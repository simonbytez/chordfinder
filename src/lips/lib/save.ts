// Saves the clip with its captions drawn on, by playing it through once and
// recording what's drawn. It takes as long as the clip does.
import { canvas, ClipError, type Clip } from "./clip";
import { drawCaptions, type Caption } from "./captions";
import type { Mode } from "./types";

const TYPES = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
const BIGGEST = 1280;

export const canSave = () => typeof MediaRecorder !== "undefined" && "captureStream" in HTMLCanvasElement.prototype;

export async function saveVideo({ clip, from, to, mode, sound, captionsAt, fonts, onProgress, signal }: {
  clip: Clip;
  from: number;
  to: number;
  mode: Mode;
  /** Whether to keep the video's own sound. */
  sound: boolean;
  captionsAt: (t: number) => Caption[];
  fonts: { loud: string; plain: string };
  onProgress: (share: number) => void;
  signal: AbortSignal;
}): Promise<{ blob: Blob; ending: "mp4" | "webm" }> {
  const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  if (!type) throw new ClipError("This browser can’t save video. Chrome, Edge and Safari can.");
  const scale = Math.min(1, BIGGEST / Math.max(clip.width, clip.height));
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  const [el, ctx] = canvas(even(clip.width), even(clip.height));

  const video = Object.assign(document.createElement("video"), { src: clip.url, playsInline: true, preload: "auto", muted: !sound });
  const stream = el.captureStream(30);
  let audio: AudioContext | null = null;
  if (sound) {
    // Routed into the recording and not to the speakers
    audio = new AudioContext();
    const out = audio.createMediaStreamDestination();
    audio.createMediaElementSource(video).connect(out);
    out.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    await audio.resume();
  }
  const draw = () => {
    ctx.drawImage(video, 0, 0, el.width, el.height);
    drawCaptions(ctx, el.width, el.height, captionsAt(video.currentTime), mode, fonts);
  };
  try {
    await new Promise<void>((resolve, reject) => {
      video.addEventListener("seeked", () => resolve(), { once: true });
      video.addEventListener("error", () => reject(new ClipError("Couldn’t open the video to save it.")), { once: true });
      video.addEventListener("loadedmetadata", () => { video.currentTime = Math.max(0.0001, from); }, { once: true });
    });
    draw();
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6_000_000 });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new ClipError("Recording stopped partway. Try again."));
    });
    recorder.start(1000);
    await video.play();
    await new Promise<void>((resolve, reject) => {
      const step = () => {
        if (signal.aborted) return reject(new DOMException("Stopped", "AbortError"));
        draw();
        onProgress(Math.min(1, (video.currentTime - from) / (to - from)));
        if (video.ended || video.currentTime >= to) return resolve();
        requestAnimationFrame(step);
      };
      step();
    }).finally(() => {
      video.pause();
      if (recorder.state !== "inactive") recorder.stop();
    });
    await stopped;
    return { blob: new Blob(parts, { type: type.split(";")[0] }), ending: type.startsWith("video/mp4") ? "mp4" : "webm" };
  } finally {
    stream.getTracks().forEach((t) => t.stop());
    void audio?.close();
    video.removeAttribute("src");
    video.load();
  }
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
