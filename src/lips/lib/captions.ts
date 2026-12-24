// Captions, drawn the same way over the player and into the saved video.
import type { Mode } from "./types";

export type Caption = { text: string; who: string; color: string };

/** Always on the picture, so made-up words can't be passed off as what someone said. */
export const TAG: Record<Mode, string> = { home: "Lip reading: AI’s guess", bad: "Bad lip reading: all made up" };

/** Splits text into lines no wider than `most`. */
export function wrap(text: string, most: number, widthOf: (s: string) => number): string[] {
  const out: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && widthOf(`${last} ${word}`) <= most) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

export function drawCaptions(ctx: CanvasRenderingContext2D, w: number, h: number, captions: Caption[], mode: Mode, fonts: { loud: string; plain: string }) {
  const unit = Math.max(14, Math.min(w * 0.052, h * 0.075));
  ctx.save();
  ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  let bottom = h - unit * 0.9;
  for (const c of [...captions].reverse()) {
    const size = mode === "bad" ? unit * 1.12 : unit;
    ctx.font = mode === "bad" ? `400 ${size}px ${fonts.loud}` : `600 ${size}px ${fonts.plain}`;
    const lines = wrap(c.text, w * 0.86, (s) => ctx.measureText(s).width);
    const step = size * 1.22;
    if (mode === "bad") {
      lines.forEach((line, i) => {
        const y = bottom - (lines.length - 1 - i) * step;
        ctx.lineWidth = size * 0.24;
        ctx.strokeStyle = "#2a0a12";
        ctx.strokeText(line, w / 2, y);
        ctx.fillStyle = "#fff";
        ctx.fillText(line, w / 2, y);
      });
    } else {
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const pad = size * 0.5;
      ctx.fillStyle = "rgba(20, 8, 10, 0.78)";
      ctx.beginPath();
      ctx.roundRect(w / 2 - widest / 2 - pad, bottom - (lines.length - 1) * step - size * 0.98 - pad * 0.35, widest + pad * 2, (lines.length - 1) * step + size * 1.28 + pad * 0.7, size * 0.35);
      ctx.fill();
      ctx.fillStyle = "#fff8f2";
      lines.forEach((line, i) => ctx.fillText(line, w / 2, bottom - (lines.length - 1 - i) * step));
    }
    let top = bottom - lines.length * step - size * 0.1;
    if (c.who) {
      const small = size * 0.62;
      ctx.font = `700 ${small}px ${fonts.plain}`;
      const width = ctx.measureText(c.who).width + small * 1.1;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.roundRect(w / 2 - width / 2, top - small * 1.25, width, small * 1.5, small * 0.75);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(c.who, w / 2, top - small * 0.15);
      top -= small * 1.7;
    }
    bottom = top - unit * 0.25;
  }
  const tag = Math.max(11, unit * 0.5);
  ctx.font = `600 ${tag}px ${fonts.plain}`;
  ctx.textAlign = "left";
  const width = ctx.measureText(TAG[mode]).width;
  ctx.fillStyle = "rgba(20, 8, 10, 0.62)";
  ctx.beginPath();
  ctx.roundRect(tag * 0.7, tag * 0.7, width + tag * 1.2, tag * 1.75, tag * 0.5);
  ctx.fill();
  ctx.fillStyle = "#fff8f2";
  ctx.fillText(TAG[mode], tag * 1.3, tag * 1.93);
  ctx.restore();
}

const stamp = (t: number) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(ms / 3600000))}:${two(Math.floor(ms / 60000) % 60)}:${two(Math.floor(ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`;
};

/** A subtitle file, timed against the whole video. */
export function srt(lines: { start: number; end: number; who: string; text: string }[], mode: Mode): string {
  const first = lines[0] ? [{ start: Math.max(0, lines[0].start - 0.001), end: lines[0].end, text: `[${TAG[mode]}]\n${lines[0].who ? `${lines[0].who}: ` : ""}${lines[0].text}` }] : [];
  const rest = lines.slice(1).map((l) => ({ ...l, text: `${l.who ? `${l.who}: ` : ""}${l.text}` }));
  return [...first, ...rest].map((l, i) => `${i + 1}\n${stamp(l.start)} --> ${stamp(l.end)}\n${l.text}\n`).join("\n");
}
