"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { aborted, AiError } from "@ai/run";
import { siteEngine, useSiteAi } from "@ai/settings";
import { Clip, ClipError } from "../lib/clip";
import { findFaces, loadFinder } from "../lib/faces";
import { batches, readBatch } from "../lib/read";
import { beats, quantile, talking, usual } from "../lib/shapes";
import { portrait } from "../lib/sheets";
import { textOf, type Line, type Mode, type Person, type Read, type Reads } from "../lib/types";
import { AiDialog } from "./AiDialog";
import { Finding, paint } from "./Finding";
import s from "./Lips.module.css";
import { People } from "./People";
import { Results, type Progress } from "./Results";
import { Start } from "./Start";
import { Trim } from "./Trim";

type Stage = "start" | "trim" | "finding" | "people" | "results";
type Found = { from: number; to: number; people: Person[]; lines: Line[]; quiet: number };

const never = () => () => {};
const NOTHING: Record<Mode, Reads> = { home: {}, bad: {} };

/** Who's in this part of the clip, and when their lips move. */
async function whoTalks(clip: Clip, from: number, to: number, options: Parameters<typeof findFaces>[3]): Promise<Found> {
  const tracks = (await findFaces(clip, from, to, options)).filter((t) => t.samples.length >= 6);
  if (!tracks.length) throw new ClipError("No faces turned up in that part. They need to be fairly close to the camera and facing it at least a little. Try another part.");
  const talkers = tracks.map((t) => ({ ...t, talk: talking(t.samples) })).filter((t) => t.talk.length);
  if (!talkers.length) throw new ClipError(tracks.length === 1 ? "There’s a face in that part, but its lips barely move. Try another part." : "There are faces in that part, but nobody’s lips move much. Try another part.");
  const people: Person[] = [];
  for (const [i, t] of talkers.entries()) {
    people.push({
      id: i + 1, name: talkers.length === 1 ? "Them" : `Person ${i + 1}`, on: true, samples: t.samples,
      face: await portrait(clip, t.samples, options.signal),
      mouthPx: quantile(t.samples.map((x) => x.mouth.w), 0.5), turned: t.samples.reduce((sum, x) => sum + x.turned, 0) / t.samples.length,
    });
  }
  const lines = talkers
    .flatMap((t, i) => t.talk.map((x) => ({ ...x, person: i + 1, beats: beats(t.samples, x, usual(t.samples)) })))
    .sort((a, b) => a.start - b.start)
    .map((l, i) => ({ ...l, id: i + 1 }));
  return { from, to, people, lines, quiet: tracks.length - talkers.length };
}

export function LipsApp() {
  const ai = useSiteAi();
  // The server can't know what's connected in this browser, so nothing about it shows until the page is running
  const here = useSyncExternalStore(never, () => true, () => false);
  const [stage, setStage] = useState<Stage>("start");
  const [mode, setMode] = useState<Mode>("home");
  const [clip, setClip] = useState<Clip | null>(null);
  const [opening, setOpening] = useState(false);
  const [from, setFrom] = useState(0);
  const [length, setLength] = useState(30);
  const [note, setNote] = useState("");
  const [share, setShare] = useState(0);
  const [found, setFound] = useState<Found | null>(null);
  const [reads, setReads] = useState(NOTHING);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [asking, setAsking] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const [connecting, setConnecting] = useState<string | null>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const work = useRef<AbortController | null>(null);

  useEffect(() => () => work.current?.abort(), []);
  useEffect(() => () => clip?.close(), [clip]);
  // Answers cost money, so leaving partway through getting them asks first
  useEffect(() => {
    if (!progress) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [progress]);

  const begin = () => {
    work.current?.abort();
    const mine = new AbortController();
    work.current = mine;
    setProblem("");
    return mine.signal;
  };

  const open = async (file: File) => {
    const signal = begin();
    setOpening(true);
    try {
      const next = await Clip.open(file);
      if (signal.aborted) return next.close();
      setClip(next);
      setFrom(0);
      setLength(next.duration > 15 ? 30 : 15);
      setFound(null);
      setReads(NOTHING);
      setStage("trim");
      // Fetched while they pick a part, so finding faces starts right away
      void loadFinder().catch(() => {});
    } catch (err) {
      setProblem(err instanceof ClipError
        ? `${err.message} Old formats like AVI, WMV and DVD files usually need turning into an MP4 first. HandBrake does that for free.`
        : "Couldn’t open that file. Try another one.");
    } finally {
      setOpening(false);
    }
  };

  const find = async () => {
    if (!clip) return;
    const signal = begin();
    setShare(0);
    setStage("finding");
    let n = 0;
    try {
      const result = await whoTalks(clip, from, Math.min(clip.duration, from + length), {
        signal,
        onFrame: (video, seen, done) => {
          if (live.current) paint(live.current, video, seen);
          if (n++ % 3 === 0 || done === 1) setShare(done);
        },
      });
      setFound(result);
      setReads(NOTHING);
      setStage("people");
    } catch (err) {
      if (signal.aborted || aborted(err)) return;
      if (!(err instanceof ClipError)) console.error(err);
      setProblem(err instanceof ClipError ? err.message : "The face finder didn’t start. Reload the page and try again, or try Chrome.");
      setStage("trim");
    }
  };

  const change = (m: Mode, some: Reads) => setReads((all) => ({ ...all, [m]: { ...all[m], ...some } }));

  const failed = (err: unknown) => {
    if (!(err instanceof AiError)) console.error(err);
    const message = err instanceof AiError || err instanceof ClipError ? err.message : "Something went wrong while reading. Try again.";
    if (err instanceof AiError && (err.kind === "key" || err.kind === "model")) setConnecting(message);
    else setProblem(message);
  };

  const people = found?.people.filter((p) => p.on) ?? [];
  const lines = found?.lines.filter((l) => people.some((p) => p.id === l.person)) ?? [];

  /** Reads every line that hasn't been yet, a few at a time. */
  const read = async () => {
    const engine = siteEngine();
    if (!clip || !found) return;
    if (!engine) return setConnecting("");
    const signal = begin();
    setStage("results");
    const m = mode;
    const known: Reads = { ...reads[m] };
    const left = lines.filter((l) => !known[l.id] || known[l.id].state === "failed" || known[l.id].state === "waiting");
    const blank: Read = { state: "waiting", readings: [], pick: 0, own: null };
    change(m, Object.fromEntries(left.map((l) => [l.id, blank])));
    setProgress({ done: 0, total: left.length, look: null });
    let done = 0;
    try {
      for (const batch of batches(left)) {
        const before = lines
          .filter((l) => l.start < batch[0].start && textOf(known[l.id]))
          .slice(-12)
          .map((l) => `${people.find((p) => p.id === l.person)?.name}: ${textOf(known[l.id])}`);
        const got = await readBatch({ clip, people, mode: m, note, engine, signal }, batch, {
          before, onLook: (start, end) => setProgress({ done, total: left.length, look: [Math.max(0, start - found.from), Math.max(0, end - found.from)] }),
        });
        Object.assign(known, got);
        done += batch.length;
        change(m, got);
        setProgress({ done, total: left.length, look: null });
      }
    } catch (err) {
      if (!signal.aborted && !aborted(err)) failed(err);
      change(m, Object.fromEntries(left.filter((l) => !known[l.id] || known[l.id].state === "waiting").map((l) => [l.id, { ...blank, state: "failed" as const }])));
    } finally {
      if (work.current?.signal === signal) setProgress(null);
    }
  };

  const again = async (line: Line) => {
    const engine = siteEngine();
    if (!clip) return;
    if (!engine) return setConnecting("");
    const signal = begin();
    const m = mode;
    setAsking(line.id);
    try {
      const old = reads[m][line.id];
      const near = lines.filter((l) => l.id !== line.id && l.start < line.start && textOf(reads[m][l.id])).slice(-8)
        .map((l) => `${people.find((p) => p.id === l.person)?.name}: ${textOf(reads[m][l.id])}`);
      const got = await readBatch({ clip, people, mode: m, note, engine, signal }, [line], { before: near, avoid: old?.readings.map((r) => r.text) });
      // Nothing new is no reason to lose what was there
      if (got[line.id].state === "done" || !old?.readings.length) change(m, got);
      else setProblem("It didn’t come up with anything better for that line.");
    } catch (err) {
      if (!signal.aborted && !aborted(err)) failed(err);
    } finally {
      setAsking(null);
    }
  };

  const goTo = (to: Stage) => {
    begin();
    setProgress(null);
    setStage(to);
  };

  return (
    <div className={s.app}>
      <header className={s.top}>
        {/* The home page is on the other router, so this has to be a full page load */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">← boomcat</a>
        {stage !== "start" && <button type="button" className={s.logo} onClick={() => goTo("start")}>Read My Lips</button>}
        {here && (
          <button type="button" className={s.aiButton} onClick={() => setConnecting("")}>
            <Sparkles size={16} />{ai.ready ? ai.label : "Connect your AI"}
          </button>
        )}
      </header>

      {problem && stage !== "results" && <p className={`${s.problem} ${s.wide}`} role="alert">{problem}</p>}

      {stage === "start" && <Start mode={mode} setMode={setMode} ready={here ? ai.ready : null} maker={ai.provider.company} busy={opening} onFile={(f) => void open(f)}
        last={found && clip ? clip.name : null} onLast={() => goTo(Object.keys(reads.home).length + Object.keys(reads.bad).length ? "results" : "people")} />}
      {stage === "trim" && clip && (
        <Trim clip={clip} mode={mode} from={from} length={length} note={note} setFrom={setFrom} setLength={setLength} setNote={setNote}
          onFind={() => void find()} onBack={() => goTo("start")} />
      )}
      {stage === "finding" && clip && <Finding clip={clip} live={live} share={share} loading={share === 0} onStop={() => goTo("trim")} />}
      {stage === "people" && found && (
        <People people={found.people} lines={found.lines} quiet={found.quiet} mode={mode} model={ai.ready ? ai.label : "the AI you connect"}
          onChange={(id, c) => setFound({ ...found, people: found.people.map((p) => (p.id === id ? { ...p, ...c } : p)) })}
          onRead={() => void read()} onBack={() => goTo("trim")} />
      )}
      {stage === "results" && clip && found && (
        <Results key={`${found.from} ${found.to}`} clip={clip} from={found.from} to={found.to} people={people} lines={lines} mode={mode} setMode={(m) => { setProblem(""); setMode(m); }}
          reads={reads[mode]} progress={progress} problem={problem} asking={asking}
          onChange={(id, c) => change(mode, { [id]: { ...(reads[mode][id] ?? { state: "done", readings: [], pick: 0, own: null }), ...c } })}
          onRead={() => void read()} onStop={() => work.current?.abort()} onAgain={(l) => void again(l)} onBack={() => goTo("people")} />
      )}

      {connecting !== null && <AiDialog why={connecting} onClose={() => setConnecting(null)} />}
    </div>
  );
}
