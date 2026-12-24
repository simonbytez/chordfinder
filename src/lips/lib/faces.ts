// Finding everyone's faces in a clip and following their lips, on this device,
// with MediaPipe's face model. The model and its engine are served from this
// site rather than a CDN, since the page has the visitor's API key on it.
import type { FaceLandmarker, FaceLandmarkerResult, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { canvas, type Clip } from "./clip";
import type { Box, Sample, Track } from "./types";

/** Looks a second. The quickest lip movements, like the b in "maybe", last about a fifteenth of one. */
export const RATE = 15;
const LOOK_AROUND = 5;      // look for new faces every this many frames
const LOST_AFTER = 8;       // frames without a face before giving up on it
const BACK_WITHIN = 3;      // seconds in which a face in the same place is the same person
const MOST_PEOPLE = 6;

let loading: Promise<FaceLandmarker> | null = null;

export function loadFinder(): Promise<FaceLandmarker> {
  loading ??= (async () => {
    const { FaceLandmarker } = await import("@mediapipe/tasks-vision");
    return FaceLandmarker.createFromOptions(
      {
        wasmLoaderPath: new URL("@mediapipe/tasks-vision/wasm/vision_wasm_internal.js", import.meta.url).href,
        wasmBinaryPath: new URL("@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm", import.meta.url).href,
      },
      {
        baseOptions: { modelAssetPath: "/lips/face_landmarker.task", delegate: "CPU" },
        runningMode: "IMAGE", numFaces: MOST_PEOPLE, outputFaceBlendshapes: true,
      },
    );
  })();
  loading.catch(() => { loading = null; });
  return loading;
}

const middle = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** How much two boxes overlap, 0 to 1. */
export function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return 0;
  return (w * h) / (a.w * a.h + b.w * b.h - w * h);
}

function measure(points: NormalizedLandmark[], shapes: Map<string, number>, part: Box, t: number): Sample {
  const at = (i: number) => ({ x: part.x + points[i].x * part.w, y: part.y + points[i].y * part.h });
  const gap = (a: number, b: number) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (let i = 0; i < 468; i++) {
    const p = at(i);
    left = Math.min(left, p.x);
    right = Math.max(right, p.x);
    top = Math.min(top, p.y);
    bottom = Math.max(bottom, p.y);
  }
  const eyes = [at(33), at(263)];
  const lips = [at(61), at(291)];
  const side = (at(1).x - at(234).x) / (at(454).x - at(234).x || 1);
  const v = (name: string) => shapes.get(name) ?? 0;
  return {
    t,
    face: { x: left, y: top, w: right - left, h: bottom - top },
    mouth: { x: (lips[0].x + lips[1].x) / 2, y: (at(13).y + at(14).y) / 2, w: gap(61, 291), tilt: Math.atan2(eyes[1].y - eyes[0].y, eyes[1].x - eyes[0].x) },
    open: gap(13, 14) / (gap(10, 152) || 1),
    wide: gap(61, 291) / (gap(33, 263) || 1),
    round: Math.max(v("mouthPucker"), v("mouthFunnel")),
    tuck: v("mouthRollLower"),
    turned: Math.min(1, Math.abs(side - 0.5) * 2),
  };
}

const samplesIn = (result: FaceLandmarkerResult, part: Box, t: number) =>
  result.faceLandmarks.map((points, i) =>
    measure(points, new Map(result.faceBlendshapes[i]?.categories.map((c) => [c.categoryName, c.score])), part, t));

type Follow = Track & { missed: number };

/** Where to look for new faces: everywhere, and in a big picture, closer in too, since small faces get missed. */
function views(w: number, h: number): Box[] {
  const all = [{ x: 0, y: 0, w, h }];
  if (Math.max(w, h) < 1200) return all;
  const pw = w * 0.6, ph = h * 0.6;
  return [...all, ...[0, w - pw].flatMap((x) => [0, h - ph].map((y) => ({ x, y, w: pw, h: ph })))];
}

export async function findFaces(clip: Clip, from: number, to: number, { signal, onFrame }: {
  signal?: AbortSignal;
  /** Called with each frame as it's looked at, and who's in it. */
  onFrame?: (video: HTMLVideoElement, seen: { id: number; sample: Sample }[], share: number) => void;
}): Promise<Track[]> {
  const finder = await loadFinder();
  const [pad, ctx] = canvas(384, 384);
  const look = (video: HTMLVideoElement, part: Box, size: number, t: number) => {
    const scale = size / Math.max(part.w, part.h);
    pad.width = Math.max(1, Math.round(part.w * scale));
    pad.height = Math.max(1, Math.round(part.h * scale));
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(video, part.x, part.y, part.w, part.h, 0, 0, pad.width, pad.height);
    return samplesIn(finder.detect(pad), part, t);
  };
  const around = views(clip.width, clip.height);
  const following: Follow[] = [];
  const lost: Follow[] = [];
  let ids = 0;

  const count = Math.max(1, Math.floor((to - from) * RATE));
  for (let i = 0; i < count; i++) {
    const t = from + i / RATE;
    await clip.at(t, (video) => {
      const seen: { id: number; sample: Sample }[] = [];
      const taken = (s: Sample) => seen.some((o) => overlap(o.sample.face, s.face) > 0.25);

      // Each person being followed gets a close look at where they last were
      for (const f of following) {
        const last = f.samples[f.samples.length - 1].face;
        const c = middle(last);
        const reach = Math.max(last.w, last.h) * (1.9 + f.missed * 0.25);
        const x = Math.max(0, c.x - reach / 2), y = Math.max(0, c.y - reach / 2);
        const part = { x, y, w: Math.min(clip.width - x, reach), h: Math.min(clip.height - y, reach) };
        const near = look(video, part, 384, t)
          .map((s) => ({ s, over: overlap(s.face, last) }))
          .filter(({ s, over }) => over > 0.15 && !taken(s))
          .sort((a, b) => b.over - a.over)[0];
        if (near) {
          f.samples.push(near.s);
          f.missed = 0;
          seen.push({ id: f.id, sample: near.s });
        } else f.missed++;
      }
      for (let k = following.length - 1; k >= 0; k--) if (following[k].missed >= LOST_AFTER) lost.push(...following.splice(k, 1));

      if (i % LOOK_AROUND === 0 && following.length < MOST_PEOPLE) {
        for (const part of around) {
          for (const s of look(video, part, 960, t)) {
            if (taken(s) || following.length >= MOST_PEOPLE) continue;
            const known = following.find((f) => overlap(f.samples[f.samples.length - 1].face, s.face) > 0.15);
            if (known) continue;
            const back = lost.findIndex((f) => {
              const last = f.samples[f.samples.length - 1];
              return t - last.t < BACK_WITHIN && overlap(last.face, s.face) > 0.3;
            });
            const f = back >= 0 ? lost.splice(back, 1)[0] : { id: ++ids, samples: [], missed: 0 };
            f.samples.push(s);
            f.missed = 0;
            following.push(f);
            seen.push({ id: f.id, sample: s });
          }
        }
      }
      onFrame?.(video, seen, (i + 1) / count);
    }, signal);
  }
  return [...lost, ...following].map(({ id, samples }) => ({ id, samples })).sort((a, b) => a.id - b.id);
}
