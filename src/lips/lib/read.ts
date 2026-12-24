// Asking the AI what people are saying, or for something funnier. A few lines go
// in each request, in order, along with what's been read so far. GPT-6.3 Astra
// looks at the video itself, through frames cut here as it asks for them; other
// models get each line as a contact sheet of the person's mouth.
import { readJson } from "@ai/json";
import { watchesVideo } from "@ai/providers";
import { AiError, run, type AiImage, type Engine, type Schema } from "@ai/run";
import { watch } from "@ai/watch";
import type { Clip } from "./clip";
import { fit } from "./fit";
import { mouthBox, mouthSheet, scene } from "./sheets";
import type { Box, Line, Mode, Person, Read, Reading, Sure } from "./types";

const MOST_LINES = 6;
const MOST_TALK = 18;    // seconds of talking in one request

const HOME = `You are an expert lip reader. A family has a silent home movie and wants to know what people in it were probably saying.

You get short stretches where one person seems to be talking, called lines, with when each happens. Software has also measured the shape of the person's lips through each line. Treat that as a hint: it is often right about when the lips close, and less sure about the rest.

For each line:
- Work through the mouth in order. Find where the lips close (p, b, m), where the lower lip tucks under the teeth (f, v), where they round (oo, oh, w, sh, ch) and where they spread (ee, s). Count the syllables from how often the mouth opens.
- Then find ordinary words that fit those shapes, in that order, in that much time. People say about 3 to 6 syllables a second.
- Use the scene, what the family told you and the lines around it to choose between words that look the same on the lips. "Pat", "bat" and "mat" do.
- Give up to 3 readings, best first, that differ in a way that matters. Write what was said and nothing else, with normal punctuation.
- Rate each one: "clear" if you could follow the whole mouth and little else fits, "likely" if most of it fits and it makes sense here, "guess" for anything less. Most lip reading is a guess. Say so.
- If they're chewing, smiling, laughing or just breathing, set talking to false and give no readings.
- Use a person's name only if the family mentioned it. Don't make up news, secrets or anything hurtful. If a line seems to be something like that, give it as a guess alongside a plainer one.
- Write in the language they're most likely speaking.`;

const BAD = `You write bad lip readings: captions for a video that match people's mouths perfectly and are completely wrong.

You get short stretches where one person seems to be talking, called lines, with when each happens. Software has also measured the shape of the person's lips through each line.

For each line:
- Look at the mouth, and write words that really could be coming out of it: lips closing on p, b and m, tucking for f and v, rounding for oo, oh, w and sh, spreading for ee, and the same number of syllables. The joke only works if it looks right.
- Make it absurd, specific and said in total earnest. "My ferret has a boat permit" beats "I like cheese". Odd nouns, strangely formal requests, tiny grievances. Never explain the joke.
- Let lines answer each other, and let an idea come back later, so the whole clip feels like one very strange conversation.
- Play against what's on screen. If someone is blowing out candles, they aren't talking about cake.
- Give 3 different versions of each line, funniest first.
- Set talking to false only if the mouth hardly moves.
- These are real people, probably someone's family. Be silly and never mean: nothing about their looks, bodies, age, race, religion or health, nothing sexual, no slurs, no crimes pinned on anyone, nothing that could pass for something they really said.`;

const reading = (fields: Schema) => ({ type: "object", additionalProperties: false, required: Object.keys(fields), properties: fields });
export const schemaFor = (mode: Mode): Schema => reading({
  lines: {
    type: "array",
    items: reading({
      line: { type: "integer", description: "The line's number." },
      talking: { type: "boolean" },
      readings: {
        type: "array",
        items: reading({
          text: { type: "string" },
          ...(mode === "home" ? { sure: { type: "string", enum: ["clear", "likely", "guess"] } } : {}),
        }),
      },
    }),
  },
});

export type Reader = {
  clip: Clip;
  people: Person[];
  mode: Mode;
  /** What the person told us about the video. */
  note: string;
  engine: Engine;
  signal?: AbortSignal;
};

/** Splits lines into requests, keeping them in order. */
export function batches(lines: Line[]): Line[][] {
  const out: Line[][] = [];
  let talk = 0;
  for (const line of [...lines].sort((a, b) => a.start - b.start)) {
    const length = line.end - line.start;
    const last = out[out.length - 1];
    if (last && last.length < MOST_LINES && talk + length <= MOST_TALK) {
      last.push(line);
      talk += length;
    } else {
      out.push([line]);
      talk = length;
    }
  }
  return out;
}

/** The part of the picture a person's mouth stays in through a line, for asking about it up close. */
export function mouthArea(person: Person, line: Line, width: number, height: number): Box {
  const boxes = person.samples.filter((s) => s.t >= line.start - 0.05 && s.t <= line.end + 0.05).map((s) => mouthBox(s, 1.9));
  const left = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.x))));
  const top = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.y))));
  const right = Math.min(width, Math.ceil(Math.max(...boxes.map((b) => b.x + b.w))));
  const bottom = Math.min(height, Math.ceil(Math.max(...boxes.map((b) => b.y + b.h))));
  return { x: left, y: top, w: Math.max(2, right - left), h: Math.max(2, bottom - top) };
}

/**
 * How big to ask for those frames, so the lips themselves come out about 100 pixels
 * wide even when the head moves around. Frames are paid for in 32-pixel squares, so whole ones.
 */
export function frameSize(area: Box, mouthPx: number): { w: number; h: number } {
  const scale = Math.min(100 / Math.max(8, mouthPx), 640 / area.w, 480 / area.h);
  const whole = (n: number) => Math.max(96, Math.round((n * scale) / 32) * 32);
  return { w: whole(area.w), h: whole(area.h) };
}

const secs = (n: number) => n.toFixed(2);

function describe(line: Line, person: Person): string {
  const shapes = line.beats.map((b) => `${b.shape} ${secs(b.end - b.start)}`).join(", ");
  return `Line ${line.id}: ${person.name.trim() || "Someone"}, ${secs(line.start)} to ${secs(line.end)} s (${secs(line.end - line.start)} s long). Lips measured, in seconds: ${shapes || "nothing clear"}.`;
}

function question(r: Reader, lines: Line[], before: string[], avoid: string[]): string {
  const who = new Map(r.people.map((p) => [p.id, p]));
  return [
    r.note.trim() ? `About the video, from the family: ${r.note.trim()}` : "The family didn’t say anything about the video.",
    `People: ${[...new Set(r.people.map((p) => p.name.trim() || "Someone"))].join(", ")}.`,
    before.length ? `The lines before these, as ${r.mode === "home" ? "read" : "written"} so far:\n${before.join("\n")}` : "",
    avoid.length ? `These were already offered for this line and weren’t right. Come up with different ones:\n${avoid.map((a) => `- ${a}`).join("\n")}` : "",
    `${lines.length === 1 ? "The line" : "The lines"} to ${r.mode === "home" ? "read" : "write"}:\n${lines.map((l) => describe(l, who.get(l.person)!)).join("\n")}`,
  ].filter(Boolean).join("\n\n");
}

/** Reads one batch. `before` is what came earlier in the clip, as "Name: words". */
export async function readBatch(r: Reader, lines: Line[], { before = [], avoid = [], onLook }: {
  before?: string[];
  avoid?: string[];
  onLook?: (start: number, end: number) => void;
} = {}): Promise<Record<number, Read>> {
  const text = question(r, lines, before, avoid);
  let reply: string | null = null;
  if (watchesVideo(r.engine.provider, r.engine.model)) {
    try {
      reply = await byWatching(r, lines, text, onLook);
    } catch (err) {
      // An account or a request that can't use video still gets an answer from stills
      if (!(err instanceof AiError && err.kind === "failed")) throw err;
    }
  }
  return settle(reply ?? await bySheets(r, lines, text, onLook), r, lines);
}

function byWatching(r: Reader, lines: Line[], text: string, onLook?: (start: number, end: number) => void): Promise<string> {
  const { clip } = r;
  const who = new Map(r.people.map((p) => [p.id, p]));
  const looks = lines.map((l) => {
    const person = who.get(l.person)!;
    const area = mouthArea(person, l, clip.width, clip.height);
    const size = frameSize(area, person.mouthPx);
    return `- Line ${l.id}: ${secs(Math.max(0, l.start - 0.1))} to ${secs(Math.min(clip.duration, l.end + 0.1))} s, crop x ${area.x}, y ${area.y}, width ${area.w}, height ${area.h}, size ${size.w} by ${size.h}`;
  });
  const talk = lines.reduce((sum, l) => sum + l.end - l.start + 0.2, 0);
  return watch(r.engine, clip, {
    system: r.mode === "home" ? HOME : BAD,
    text: `${text}

Look at the video to do this. The picture is ${clip.width} by ${clip.height}, and it has no sound. First take one or two whole frames, small, to see what's going on. Then read each line's stretch at 15 frames a second, cropped to the mouth:
${looks.join("\n")}
Look again, closer or at up to 25 frames a second, only where it would change your answer.`,
    schema: schemaFor(r.mode), effort: "medium", signal: r.signal, onLook,
    maxFrames: Math.min(700, Math.round(talk * 30) + 40),
  });
}

async function bySheets(r: Reader, lines: Line[], text: string, onLook?: (start: number, end: number) => void): Promise<string> {
  const who = new Map(r.people.map((p) => [p.id, p]));
  const first = lines[0], last = lines[lines.length - 1];
  const images: AiImage[] = [];
  const captions: string[] = [];
  const views = [...new Set([first.start + 0.2, (last.start + last.end) / 2])].slice(0, last.end - first.start > 3 ? 2 : 1);
  for (const t of views) {
    images.push(await scene(r.clip, t, r.signal));
    captions.push(`Picture ${images.length}: the whole scene at ${secs(t)} s.`);
  }
  for (const line of lines) {
    onLook?.(line.start, line.end);
    images.push(await mouthSheet(r.clip, who.get(line.person)!, line, r.signal));
    captions.push(`Picture ${images.length}: line ${line.id}, ${who.get(line.person)!.name}’s mouth.`);
  }
  const { text: reply } = await run(r.engine, {
    system: r.mode === "home" ? HOME : BAD,
    turns: [{
      role: "user",
      text: `${text}\n\nThe pictures:\n${captions.join("\n")}\nEach mouth picture is frames from the video in order, left to right and then down, turned level and cropped. Under each frame is its number and when it's from.`,
    }],
    images, schema: schemaFor(r.mode), effort: "medium", signal: r.signal,
  });
  return reply;
}

const SURE: Sure[] = ["clear", "likely", "guess"];

/** Too small or too far side-on for anyone to be sure of. */
export const hardToSee = (p: Pick<Person, "mouthPx" | "turned">) => p.mouthPx < 26 || p.turned > 0.9;

/** How sure to say we are: what the AI says, held back by how well the words fit and how well the mouth shows. */
export function honest(sure: Sure, score: number | null, person: Pick<Person, "mouthPx" | "turned">): Sure {
  if (score !== null && score < 0.2) return "guess";
  if (sure === "clear" && ((score !== null && score < 0.45) || hardToSee(person))) return "likely";
  return sure;
}

export function settle(reply: string, r: Pick<Reader, "people">, lines: Line[]): Record<number, Read> {
  const got = readJson(reply).lines;
  const rows = Array.isArray(got) ? (got as { line?: unknown; talking?: unknown; readings?: unknown }[]) : [];
  const out: Record<number, Read> = {};
  for (const line of lines) {
    const row = rows.find((x) => x?.line === line.id);
    const person = r.people.find((p) => p.id === line.person)!;
    const seen = new Set<string>();
    const readings: Reading[] = (Array.isArray(row?.readings) ? (row.readings as { text?: unknown; sure?: unknown }[]) : [])
      .flatMap((x) => {
        const text = typeof x?.text === "string" ? x.text.trim().replace(/^["“”]+|["“”]+$/g, "").trim() : "";
        if (!text || seen.has(text.toLowerCase())) return [];
        seen.add(text.toLowerCase());
        const score = fit(text, line.beats);
        const sure = SURE.includes(x.sure as Sure) ? (x.sure as Sure) : "guess";
        return [{ text, fit: score, sure: honest(sure, score, person) }];
      })
      .slice(0, 3);
    out[line.id] = !row
      ? { state: "failed", readings: [], pick: 0, own: null }
      : { state: row.talking === false || !readings.length ? "silent" : "done", readings, pick: 0, own: null };
  }
  return out;
}
