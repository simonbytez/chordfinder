// Contact sheets: one line's mouth, frame after frame, on a single picture. It's
// how AIs that can't ask for video get to see one.
import { canvas, jpeg, type Clip } from "./clip";
import type { AiImage } from "@ai/run";
import type { Box, Line, Person, Sample } from "./types";

const TILE = { w: 168, h: 126 };
const COLUMNS = 6;
const LABEL = 16;
const MOST = 42;      // frames on one sheet
const RATE = 12.5;    // frames a second, if they fit

/** Where the mouth is, with a little of the chin and cheeks, in the shape of a tile. */
export function mouthBox(s: Sample, room = 2.1): Box {
  const w = Math.max(24, s.mouth.w * room, s.face.w * 0.5);
  const h = (w * TILE.h) / TILE.w;
  return { x: s.mouth.x - w / 2, y: s.mouth.y - h * 0.46, w, h };
}

/** The measurement closest to a moment. */
export function sampleAt(samples: Sample[], t: number): Sample {
  let lo = 0, hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].t < t) lo = mid + 1;
    else hi = mid;
  }
  const before = samples[Math.max(0, lo - 1)];
  return Math.abs(before.t - t) < Math.abs(samples[lo].t - t) ? before : samples[lo];
}

/** When each frame on a line's sheet is from. */
export function sheetTimes(line: Pick<Line, "start" | "end">): number[] {
  const length = line.end - line.start;
  const count = Math.max(2, Math.min(MOST, Math.round(length * RATE)));
  return Array.from({ length: count }, (_, i) => line.start + (i * length) / (count - 1));
}

export async function mouthSheet(clip: Clip, person: Person, line: Line, signal?: AbortSignal): Promise<AiImage> {
  const times = sheetTimes(line);
  const rows = Math.ceil(times.length / COLUMNS);
  const [sheet, ctx] = canvas(COLUMNS * TILE.w, rows * (TILE.h + LABEL));
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.font = "13px sans-serif";
  ctx.textBaseline = "middle";
  for (const [i, t] of times.entries()) {
    const s = sampleAt(person.samples, t);
    const tile = await clip.cut(t, mouthBox(s), TILE, s.mouth.tilt, signal);
    const x = (i % COLUMNS) * TILE.w, y = Math.floor(i / COLUMNS) * (TILE.h + LABEL);
    ctx.drawImage(tile, x + 1, y);
    ctx.fillStyle = "#000";
    ctx.fillText(`${i + 1}.  ${t.toFixed(2)} s`, x + 6, y + TILE.h + LABEL / 2 + 1);
  }
  return { data: jpeg(sheet, 0.86), w: sheet.width, h: sheet.height };
}

/** The whole picture at one moment, for context. */
export async function scene(clip: Clip, t: number, signal?: AbortSignal): Promise<AiImage> {
  const scale = Math.min(1, 768 / Math.max(clip.width, clip.height));
  const size = { w: Math.round(clip.width * scale), h: Math.round(clip.height * scale) };
  const el = await clip.cut(t, { x: 0, y: 0, w: clip.width, h: clip.height }, size, 0, signal);
  return { data: jpeg(el, 0.8), ...size };
}

/** A square picture of someone's face, from when it was biggest and most turned to the camera. */
export async function portrait(clip: Clip, samples: Sample[], signal?: AbortSignal): Promise<string> {
  const best = samples.reduce((a, b) => (b.face.w * (1.2 - b.turned) > a.face.w * (1.2 - a.turned) ? b : a));
  const side = Math.max(best.face.w, best.face.h) * 1.5;
  const c = { x: best.face.x + best.face.w / 2, y: best.face.y + best.face.h / 2 };
  const el = await clip.cut(best.t, { x: c.x - side / 2, y: c.y - side / 2, w: side, h: side }, { w: 192, h: 192 }, 0, signal);
  return el.toDataURL("image/jpeg", 0.85);
}
