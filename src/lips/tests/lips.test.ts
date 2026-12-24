// npm run lips:test
import assert from "node:assert/strict";
import { test } from "node:test";
import { AiError } from "@ai/run";
import { frameRequest } from "@ai/watch";
import { srt, TAG, wrap } from "../lib/captions";
import { overlap } from "../lib/faces";
import { fit, shapesIn } from "../lib/fit";
import { batches, frameSize, honest, mouthArea, settle } from "../lib/read";
import { beats, LONGEST, talking, usual } from "../lib/shapes";
import { sampleAt, sheetTimes } from "../lib/sheets";
import { sameNames, type Beat, type Line, type Person, type Sample, type Shape } from "../lib/types";

const sample = (t: number, more: Partial<Sample> = {}): Sample => ({
  t, face: { x: 100, y: 100, w: 200, h: 240 }, mouth: { x: 200, y: 280, w: 70, tilt: 0 },
  open: 0.005, wide: 0.7, round: 0.05, tuck: 0.05, turned: 0.1, ...more,
});
/** A mouth at 15 looks a second, opening and closing about 4 times a second while `talk` says so. */
const face = (seconds: number, talk: (t: number) => boolean) =>
  Array.from({ length: Math.round(seconds * 15) }, (_, i) => i / 15).map((t) => sample(t, { open: talk(t) ? 0.03 + 0.028 * Math.sin(t * 25) : 0.004 }));
const seq = (shapes: string, each = 0.12): Beat[] => shapes.split(" ").map((s, i) => ({ shape: s as Shape, start: i * each, end: (i + 1) * each }));
const person = (samples: Sample[], more: Partial<Person> = {}): Person => ({ id: 1, name: "Grandpa", on: true, face: "", samples, mouthPx: 70, turned: 0.1, ...more });

test("finds when someone talks, and leaves out a still mouth and a steady grin", () => {
  const found = talking(face(10, (t) => (t > 2 && t < 4) || (t > 7 && t < 8)));
  assert.equal(found.length, 2);
  assert.ok(Math.abs(found[0].start - 2) < 0.5 && Math.abs(found[0].end - 4) < 0.5, JSON.stringify(found));
  assert.ok(found[1].start > 6.4 && found[1].end < 8.6, JSON.stringify(found));
  assert.deepEqual(talking(face(5, () => false)), []);
  assert.deepEqual(talking(Array.from({ length: 75 }, (_, i) => sample(i / 15, { open: 0.05, wide: 0.9 }))), []);
});

test("long talking is split into lines, and a face that leaves ends one", () => {
  const lines = talking(face(20, (t) => Math.floor(t * 2) % 9 !== 8));
  assert.ok(lines.length >= 4);
  assert.ok(lines.every((l) => l.end - l.start <= LONGEST + 0.3));
  for (const [i, l] of lines.entries()) if (i) assert.ok(l.start >= lines[i - 1].end - 0.25);
  const gap = talking([...face(2, () => true), ...face(2, () => true).map((s) => ({ ...s, t: s.t + 5 }))]);
  assert.equal(gap.length, 2);
});

test("a one-frame closing survives, a one-frame flicker doesn't", () => {
  const open = (n: number, at: number) => Array.from({ length: n }, (_, i) => sample((at + i) / 15, { open: 0.06 }));
  const u = usual(open(20, 0));
  const closing = [...open(4, 0), sample(4 / 15), ...open(4, 5)];
  assert.deepEqual(beats(closing, { start: 0, end: 0.6 }, u).map((b) => b.shape), ["open", "closed", "open"]);
  const flicker = [...open(4, 0), sample(4 / 15, { open: 0.03 }), ...open(4, 5)];
  assert.deepEqual(beats(flicker, { start: 0, end: 0.6 }, u).map((b) => b.shape), ["open"]);
});

test("spelling to lip shapes", () => {
  assert.deepEqual(shapesIn("boo"), ["closed", "round"]);
  assert.deepEqual(shapesIn("maybe"), ["closed", "wide", "closed", "wide"]);
  assert.deepEqual(shapesIn("five"), ["tuck", "wide", "tuck"]);
  assert.deepEqual(shapesIn("phone"), ["tuck", "round"]);
  assert.deepEqual(shapesIn("mamá"), ["closed", "open", "closed", "open"]);
  assert.equal(shapesIn("おばあちゃん"), null);
});

test("words that need the lips to close fit a mouth that closes, and not one that never does", () => {
  const closes = seq("round closed round closed wide");       // "whoa, boat by me"-ish
  const never = seq("round half wide open half");
  const withB = fit("oh maybe so", closes)!;
  const without = fit("oh maybe so", never)!;
  assert.ok(withB > without + 0.2, `${withB} against ${without}`);
  assert.ok(fit("we are all here", never)! > fit("pop pop bubble mama", never)! + 0.3);
  assert.equal(fit("お元気ですか", never), null);
  assert.equal(fit("hi", never), null);
});

test("it never sounds surer than it should", () => {
  const clear = { mouthPx: 70, turned: 0.1 };
  assert.equal(honest("clear", 0.8, clear), "clear");
  assert.equal(honest("clear", null, clear), "clear");
  assert.equal(honest("clear", 0.3, clear), "likely");
  assert.equal(honest("clear", 0.1, clear), "guess");
  assert.equal(honest("clear", 0.8, { mouthPx: 18, turned: 0.1 }), "likely");
  assert.equal(honest("guess", 0.9, clear), "guess");
});

const line = (id: number, start: number, end: number): Line => ({ id, person: 1, start, end, beats: seq("round closed round wide open") });

test("replies are read back by line number, whatever else is in them", () => {
  const people = [person([sample(0)])];
  const lines = [line(1, 0, 1), line(2, 1, 2), line(3, 2, 3)];
  const got = settle(JSON.stringify({
    lines: [
      { line: 2, talking: false, readings: [] },
      { line: 1, talking: true, readings: [{ text: "“Happy birthday!”", sure: "likely" }, { text: "happy birthday!", sure: "guess" }, { text: 7 }, { text: "Have a bird, eh?", sure: "certain" }] },
      { line: 99, talking: true, readings: [{ text: "Nobody" }] },
    ],
  }), { people }, lines);
  assert.deepEqual(got[1].readings.map((r) => r.text), ["Happy birthday!", "Have a bird, eh?"]);
  assert.equal(got[1].readings[1].sure, "guess");
  assert.equal(got[2].state, "silent");
  assert.equal(got[3].state, "failed");
  assert.deepEqual(Object.keys(got), ["1", "2", "3"]);
  assert.throws(() => settle("Sorry, no.", { people }, lines), AiError);
});

test("lines go out in order, a few at a time", () => {
  const many = Array.from({ length: 14 }, (_, i) => line(i + 1, i * 2, i * 2 + 1.5)).reverse();
  const sent = batches(many);
  assert.deepEqual(sent.flat().map((l) => l.id), Array.from({ length: 14 }, (_, i) => i + 1));
  assert.ok(sent.every((b) => b.length <= 6));
  assert.ok(batches([line(1, 0, 6), line(2, 6, 12), line(3, 12, 18), line(4, 18, 24)]).every((b) => b.length <= 3));
});

test("the mouth's part of the picture stays inside it", () => {
  const p = person([sample(0, { mouth: { x: 5, y: 8, w: 60, tilt: 0 } }), sample(0.1, { mouth: { x: 630, y: 470, w: 60, tilt: 0 } })]);
  assert.deepEqual(mouthArea(p, { ...line(1, 0, 0.1) }, 640, 480), { x: 0, y: 0, w: 640, h: 480 });
});

test("frames are sized by the mouth, in whole squares, within limits", () => {
  assert.deepEqual(frameSize({ x: 0, y: 0, w: 235, h: 81 }, 37), { w: 640, h: 224 });
  assert.deepEqual(frameSize({ x: 0, y: 0, w: 150, h: 112 }, 75), { w: 192, h: 160 });
  assert.deepEqual(frameSize({ x: 0, y: 0, w: 700, h: 500 }, 300), { w: 224, h: 160 });
});

test("sheets cover the whole line, and find the nearest measurement", () => {
  const times = sheetTimes({ start: 1, end: 7 });
  assert.equal(times[0], 1);
  assert.equal(times[times.length - 1], 7);
  assert.ok(times.length <= 42);
  const samples = [0, 1, 2, 3].map((t) => sample(t));
  assert.equal(sampleAt(samples, 1.4).t, 1);
  assert.equal(sampleAt(samples, 1.6).t, 2);
  assert.equal(sampleAt(samples, 99).t, 3);
  assert.equal(sampleAt(samples, -1).t, 0);
});

test("what the AI asks to see is checked before any frames are cut", () => {
  const clip = { duration: 10, width: 640, height: 480 };
  const call = (more: object) => ({ type: "video_read_call", video_id: "clip", start_seconds: 1, end_seconds: 3, frames: { fps: 15 }, ...more });
  assert.deepEqual(frameRequest(call({}), clip, 500), { start: 1, end: 3, fps: 15, crop: null, size: null });
  assert.deepEqual(frameRequest(call({ end_seconds: 99, frames: { fps: 2, crop: { x: 600, y: -5, width: 100, height: 100 }, size: { width: 256, height: 192 } } }), clip, 500),
    { start: 1, end: 10, fps: 2, crop: { x: 600, y: 0, width: 40, height: 100 }, size: { width: 256, height: 192 } });
  assert.match(frameRequest(call({ frames: { fps: 60 } }), clip, 500) as string, /120 frames/);
  assert.match(frameRequest(call({}), clip, 12) as string, /12 or fewer/);
  assert.match(frameRequest(call({}), clip, 0) as string, /no more frames/);
  assert.match(frameRequest(call({ start_seconds: 5, end_seconds: 5 }), clip, 500) as string, /between 0 and 10/);
  assert.match(frameRequest(call({ video_id: "other" }), clip, 500) as string, /only video/);
  assert.match(frameRequest(call({ frames: null }), clip, 500) as string, /no sound/);
  assert.match(frameRequest(call({ frames: { fps: 5, crop: { x: 900, y: 0, width: 10, height: 10 } } }), clip, 500) as string, /outside the picture/);
  assert.match(frameRequest(call({ frames: { fps: 5, size: { width: 4000, height: 3000 } } }), clip, 500) as string, /1024/);
});

test("captions wrap, and subtitles say they're made up", () => {
  assert.deepEqual(wrap("one two three four", 9, (s) => s.length), ["one two", "three", "four"]);
  assert.deepEqual(wrap("  ", 9, (s) => s.length), []);
  const file = srt([{ start: 61.5, end: 63.25, who: "Ray", text: "Hello" }, { start: 3700, end: 3701, who: "", text: "Bye" }], "bad");
  assert.ok(file.startsWith(`1\n00:01:01,499 --> 00:01:03,250\n[${TAG.bad}]\nRay: Hello\n`), file);
  assert.ok(file.includes("2\n01:01:40,000 --> 01:01:41,000\nBye\n"), file);
});

test("the same name twice is one person", () => {
  const people = [[1, "Ray"], [2, "Person 2"], [3, " ray "], [4, ""], [5, ""]].map(([id, name]) => ({ id: id as number, name: name as string }));
  assert.deepEqual([...sameNames(people)], [[1, 1], [2, 2], [3, 1], [4, 4], [5, 5]]);
});

test("overlapping faces", () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  assert.equal(overlap(a, a), 1);
  assert.equal(overlap(a, { x: 20, y: 0, w: 5, h: 5 }), 0);
  assert.ok(Math.abs(overlap(a, { x: 5, y: 0, w: 10, h: 10 }) - 1 / 3) < 1e-9);
});
