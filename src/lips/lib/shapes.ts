// From mouth measurements to when someone is talking and what shapes their lips
// make. The shapes go to the AI as a second opinion on what it sees, and are what
// its guesses get checked against.
import type { Beat, Sample, Shape } from "./types";

/** The value that `share` of the list is below. */
export function quantile(list: number[], share: number): number {
  if (!list.length) return 0;
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(share * (sorted.length - 1))))];
}

function spread(list: number[]): number {
  if (list.length < 2) return 0;
  const mean = list.reduce((a, b) => a + b, 0) / list.length;
  return Math.sqrt(list.reduce((a, b) => a + (b - mean) ** 2, 0) / list.length);
}

const WINDOW = 0.35;     // seconds either side that count as "now"
const MERGE = 0.45;      // a pause shorter than this is part of the same line
const SHORTEST = 0.4;
export const LONGEST = 6;
const PAD = 0.12;
const MISSING = 0.5;     // a face gone longer than this ends the line

export type Stretch = { start: number; end: number };

/** How much the lips are moving around each sample. A mouth held open or shut scores nothing. */
export function movement(samples: Sample[]): number[] {
  let from = 0;
  let to = 0;
  return samples.map((s) => {
    while (samples[from].t < s.t - WINDOW) from++;
    while (to < samples.length && samples[to].t <= s.t + WINDOW) to++;
    const near = samples.slice(from, to);
    return near.length < 4 ? 0 : spread(near.map((n) => n.open)) + 0.02 * spread(near.map((n) => n.round)) + 0.05 * spread(near.map((n) => n.wide));
  });
}

/** The stretches where someone seems to be talking. */
export function talking(samples: Sample[]): Stretch[] {
  if (samples.length < 4) return [];
  const moving = movement(samples);
  // Set by how much this person moves their lips, within what's plausible for anyone
  const enough = Math.min(0.013, Math.max(0.007, 0.3 * quantile(moving, 0.9)));
  const found: Stretch[] = [];
  samples.forEach((s, i) => {
    if (moving[i] < enough) return;
    const last = found[found.length - 1];
    const gone = i > 0 && s.t - samples[i - 1].t > MISSING;
    if (last && !gone && s.t - last.end <= MERGE) last.end = s.t;
    else found.push({ start: s.t, end: s.t });
  });
  const first = samples[0].t;
  const end = samples[samples.length - 1].t;
  return found
    .filter((f) => f.end - f.start >= SHORTEST)
    .map((f) => ({ start: Math.max(first, f.start - PAD), end: Math.min(end, f.end + PAD) }))
    .flatMap((f) => split(f, samples));
}

/** Breaks a long stretch where the mouth rests the longest, near its middle if there's a choice. */
function split(f: Stretch, samples: Sample[]): Stretch[] {
  const length = f.end - f.start;
  if (length <= LONGEST) return [f];
  const inside = samples.filter((s) => s.t > f.start + length * 0.25 && s.t < f.end - length * 0.25);
  if (!inside.length) return [f];
  const moving = movement(inside);
  let best = 0;
  inside.forEach((s, i) => {
    if (moving[i] + inside[i].open * 0.3 < moving[best] + inside[best].open * 0.3) best = i;
  });
  const at = inside[best].t;
  return [...split({ start: f.start, end: at }, samples), ...split({ start: at, end: f.end }, samples)];
}

/** What's normal for one person's mouth, so a wide smiler and a mumbler are read alike. */
export type Usual = { open: number; wide: number; round: number };
export const usual = (samples: Sample[]): Usual => ({
  open: Math.max(0.03, quantile(samples.map((s) => s.open), 0.95)),
  wide: quantile(samples.map((s) => s.wide), 0.6),
  round: quantile(samples.map((s) => s.round), 0.5),
});

export function shapeOf(s: Sample, u: Usual): Shape {
  if (s.open < Math.max(0.006, 0.1 * u.open)) return s.tuck > 0.35 ? "tuck" : "closed";
  if (s.tuck > 0.3 && s.open < 0.35 * u.open) return "tuck";
  if (s.round > Math.max(0.35, u.round + 0.2) || s.wide < u.wide * 0.86) return "round";
  if (s.open > 0.6 * u.open) return "open";
  if (s.wide > u.wide * 1.06) return "wide";
  return "half";
}

/** The mouth shapes through a stretch, one after another. */
export function beats(samples: Sample[], stretch: Stretch, u: Usual): Beat[] {
  const inside = samples.filter((s) => s.t >= stretch.start && s.t <= stretch.end);
  const out: Beat[] = [];
  inside.forEach((s, i) => {
    const shape = shapeOf(s, u);
    const end = inside[i + 1]?.t ?? stretch.end;
    const last = out[out.length - 1];
    if (last?.shape === shape) last.end = end;
    else out.push({ shape, start: s.t, end });
  });
  // One odd frame between two alike is noise, unless it's a closing: those really are that quick
  const quick = (b: Beat) => b.end - b.start < 0.08 && b.shape !== "closed" && b.shape !== "tuck";
  const calm: Beat[] = [];
  out.forEach((b, i) => {
    const last = calm[calm.length - 1];
    if (last && (last.shape === b.shape || (quick(b) && out[i + 1]?.shape === last.shape))) last.end = b.end;
    else calm.push({ ...b });
  });
  return calm;
}
