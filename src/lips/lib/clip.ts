// A video file open in the browser, one frame at a time. Nothing here sends
// anything anywhere.
import type { FrameRequest } from "@ai/watch";
import type { Box } from "./types";

export class ClipError extends Error {}

const once = (video: HTMLVideoElement, event: string, ms: number) =>
  new Promise<void>((resolve, reject) => {
    const done = (fn: () => void) => () => {
      clearTimeout(timer);
      video.removeEventListener(event, ok);
      video.removeEventListener("error", bad);
      fn();
    };
    const ok = done(resolve);
    const bad = done(() => reject(new ClipError("This browser can’t play that video.")));
    const timer = setTimeout(done(() => reject(new ClipError("The video took too long to load."))), ms);
    video.addEventListener(event, ok);
    video.addEventListener("error", bad);
  });

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const el = document.createElement("canvas");
  el.width = Math.max(1, Math.round(w));
  el.height = Math.max(1, Math.round(h));
  const ctx = el.getContext("2d");
  if (!ctx) throw new ClipError("This browser couldn’t draw the video.");
  return [el, ctx];
}

/** A canvas as a base64 JPEG, without the "data:" part. */
export const jpeg = (el: HTMLCanvasElement, quality = 0.85) => el.toDataURL("image/jpeg", quality).split(",")[1];

function stopIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Stopped", "AbortError");
}

export class Clip {
  /** For showing the video on the page. */
  readonly url: string;
  readonly name: string;
  duration = 0;
  width = 0;
  height = 0;
  fps = 30;
  private video: HTMLVideoElement;
  private turn: Promise<unknown> = Promise.resolve();

  private constructor(file: File) {
    this.name = file.name;
    this.url = URL.createObjectURL(file);
    this.video = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto" });
  }

  static async open(file: File): Promise<Clip> {
    const clip = new Clip(file);
    try {
      await clip.load();
      return clip;
    } catch (err) {
      clip.close();
      throw err;
    }
  }

  private async load() {
    const v = this.video;
    const ready = once(v, "loadeddata", 30000);
    v.src = this.url;
    await ready;
    if (!v.videoWidth) throw new ClipError("There’s sound in that file but no picture this browser can show.");
    // Recordings made in a browser don't say how long they are until you go looking for the end
    if (!Number.isFinite(v.duration)) {
      const end = once(v, "durationchange", 10000);
      v.currentTime = 1e7;
      await end.catch(() => {});
      if (!Number.isFinite(v.duration)) throw new ClipError("Couldn’t tell how long that video is. Try saving it as an MP4 first.");
    }
    this.duration = v.duration;
    this.width = v.videoWidth;
    this.height = v.videoHeight;
    this.fps = await this.measureRate().catch(() => 30);
  }

  /** Frames a second, from playing a moment of it. */
  private async measureRate(): Promise<number> {
    const v = this.video;
    if (!("requestVideoFrameCallback" in v)) return 30;
    v.currentTime = 0;
    const times: number[] = [];
    const watched = new Promise<void>((resolve) => {
      const next = () => v.requestVideoFrameCallback((_now, frame) => {
        times.push(frame.mediaTime);
        if (times.length < 14) next();
        else resolve();
      });
      next();
    });
    await v.play();
    await Promise.race([watched, new Promise((r) => setTimeout(r, 1200))]);
    v.pause();
    const gaps = times.slice(1).map((t, i) => t - times[i]).filter((g) => g > 0.004).sort((a, b) => a - b);
    // The shortest gaps are the true ones; longer ones are frames the browser skipped
    const gap = gaps[Math.floor(gaps.length / 4)];
    return gap ? Math.min(120, Math.round((1 / gap) * 100) / 100) : 30;
  }

  /** Goes to a moment and hands over the video to draw from. One caller at a time. */
  at<T>(t: number, draw: (video: HTMLVideoElement) => T, signal?: AbortSignal): Promise<T> {
    const mine = this.turn.then(async () => {
      stopIfAborted(signal);
      const v = this.video;
      const to = Math.min(Math.max(0, t), Math.max(0, this.duration - 0.001));
      if (Math.abs(v.currentTime - to) > 0.0005) {
        let shown = false;
        let handle = 0;
        const painted = "requestVideoFrameCallback" in v
          ? new Promise<void>((r) => { handle = v.requestVideoFrameCallback(() => { shown = true; r(); }); })
          : null;
        const seeked = once(v, "seeked", 15000);
        v.currentTime = to;
        await seeked;
        // Some browsers say they've arrived a moment before the new frame can be drawn
        if (painted && !shown) await Promise.race([painted, new Promise((r) => setTimeout(r, 40))]);
        if (painted && !shown) v.cancelVideoFrameCallback(handle);
      }
      stopIfAborted(signal);
      return draw(v);
    });
    this.turn = mine.catch(() => {});
    return mine;
  }

  /** Part of one frame, turned level if it's tilted, as a canvas of the given size. */
  cut(t: number, box: Box, size: { w: number; h: number }, tilt = 0, signal?: AbortSignal): Promise<HTMLCanvasElement> {
    return this.at(t, (video) => {
      const [el, ctx] = canvas(size.w, size.h);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, el.width, el.height);
      ctx.imageSmoothingQuality = "high";
      ctx.translate(el.width / 2, el.height / 2);
      ctx.scale(el.width / box.w, el.height / box.h);
      ctx.rotate(-tilt);
      ctx.translate(-(box.x + box.w / 2), -(box.y + box.h / 2));
      ctx.drawImage(video, 0, 0, this.width, this.height);
      return el;
    }, signal);
  }

  /** The frames an AI asked to look at (see src/ai/watch.ts). */
  async frames(want: FrameRequest, signal?: AbortSignal): Promise<{ t: number; data: string }[]> {
    const box = want.crop ? { x: want.crop.x, y: want.crop.y, w: want.crop.width, h: want.crop.height } : { x: 0, y: 0, w: this.width, h: this.height };
    const scale = Math.min(1, 1024 / Math.max(box.w, box.h));
    const size = want.size ? { w: want.size.width, h: want.size.height } : { w: box.w * scale, h: box.h * scale };
    const out: { t: number; data: string }[] = [];
    for (let i = 0; ; i++) {
      const t = want.start + i / want.fps;
      if (t >= Math.min(want.end, this.duration) - 1e-6) break;
      out.push({ t: Math.round(t * 1000) / 1000, data: jpeg(await this.cut(t, box, size, 0, signal), 0.8) });
    }
    return out;
  }

  close() {
    this.video.removeAttribute("src");
    this.video.load();
    URL.revokeObjectURL(this.url);
  }
}
