import type { RefObject } from "react";
import type { Clip } from "../lib/clip";
import type { Sample } from "../lib/types";
import { colorOf } from "../lib/colors";
import s from "./Lips.module.css";

/** Draws a frame as it's looked at, with everyone's lips picked out. */
export function paint(el: HTMLCanvasElement, video: HTMLVideoElement, seen: { id: number; sample: Sample }[]) {
  const ctx = el.getContext("2d");
  if (!ctx || !video.videoWidth) return;
  const scale = Math.min(1, 960 / video.videoWidth);
  const w = Math.round(video.videoWidth * scale), h = Math.round(video.videoHeight * scale);
  if (el.width !== w) el.width = w;
  if (el.height !== h) el.height = h;
  ctx.drawImage(video, 0, 0, w, h);
  for (const { id, sample } of seen) {
    const { x, y, w: wide, tilt } = sample.mouth;
    const half = (wide / 2) * scale, tall = Math.max(half * 0.42, sample.open * sample.face.h * scale * 0.8 + half * 0.3);
    ctx.save();
    ctx.translate(x * scale, y * scale);
    ctx.rotate(tilt);
    ctx.lineWidth = Math.max(3, w / 220);
    ctx.strokeStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, 0, half * 1.35, tall * 1.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth /= 1.6;
    ctx.strokeStyle = colorOf(id);
    ctx.stroke();
    ctx.restore();
  }
}

export function Finding({ clip, live, share, loading, onStop }: {
  clip: Clip;
  live: RefObject<HTMLCanvasElement | null>;
  share: number;
  loading: boolean;
  onStop: () => void;
}) {
  return (
    <main className={s.finding}>
      <div className={s.screen} style={{ aspectRatio: `${clip.width} / ${clip.height}` }}><canvas ref={live} /></div>
      <div className={s.panel}>
        <h2>{loading ? "Getting ready" : "Looking for lips"}</h2>
        <progress value={share} max={1} aria-label="How far through the video" />
        <p>This happens on your device. The face finder is Google’s MediaPipe. It tells Google how often and how fast it runs, but never what it sees.</p>
        <button type="button" className={s.plain} onClick={onStop}>Stop</button>
      </div>
    </main>
  );
}
