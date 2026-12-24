import { Captions, Download, LoaderCircle, Pause, Play, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { drawCaptions, srt, type Caption } from "../lib/captions";
import { ClipError, type Clip } from "../lib/clip";
import { clock } from "../lib/clock";
import { colorOf } from "../lib/colors";
import { canSave, download, saveVideo } from "../lib/save";
import { canSpeak, hush, say } from "../lib/speak";
import { sameNames, textOf, type Line, type Mode, type Person, type Read, type Reads } from "../lib/types";
import { Lanes } from "./Lanes";
import s from "./Lips.module.css";

const LINGER = 0.35;   // seconds a caption stays up after the lips stop

const fonts = () => {
  const style = getComputedStyle(document.documentElement);
  return {
    loud: `${style.getPropertyValue("--font-bagel") || "Impact"}, sans-serif`,
    plain: `${style.getPropertyValue("--font-instrument") || "system-ui"}, sans-serif`,
  };
};

const SURE = { clear: "Fairly sure", likely: "Likely", guess: "A guess" };

export type Progress = { done: number; total: number; look: [number, number] | null };

export function Results({ clip, from, to, people, lines, mode, setMode, reads, progress, problem, asking, onChange, onRead, onStop, onAgain, onBack }: {
  clip: Clip;
  from: number;
  to: number;
  /** Only the ones being read. */
  people: Person[];
  lines: Line[];
  mode: Mode;
  setMode: (m: Mode) => void;
  reads: Reads;
  progress: Progress | null;
  problem: string;
  /** The line that's being asked about again. */
  asking: number | null;
  onChange: (line: number, change: Partial<Read>) => void;
  onRead: () => void;
  onStop: () => void;
  onAgain: (line: Line) => void;
  onBack: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const until = useRef(to);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [sound, setSound] = useState<Record<Mode, boolean>>({ home: true, bad: false });
  const [voices, setVoices] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [trouble, setTrouble] = useState("");
  const cancel = useRef<AbortController | null>(null);

  const same = useMemo(() => sameNames(people), [people]);
  const started = lines.some((l) => reads[l.id]);
  const spoken = useMemo(() => {
    const who = new Map(people.map((p) => [p.id, p]));
    const several = new Set(same.values()).size > 1;
    return lines.flatMap((l) => {
      const text = textOf(reads[l.id]);
      return text ? [{ line: l, start: l.start, end: l.end, person: same.get(l.person)!, text, who: several ? who.get(l.person)!.name.trim() : "", color: colorOf(same.get(l.person)!) }] : [];
    });
  }, [lines, reads, people, same]);

  const captionsAt = useCallback((t: number): Caption[] => {
    const up = spoken.filter((x) => t >= x.start - 0.02 && t < x.end + LINGER);
    // Someone's next line replaces their last one straight away
    return up.filter((x) => !up.some((y) => y.person === x.person && y.start > x.start));
  }, [spoken]);

  // Draws the captions over the video and moves the playhead, for as long as this is on screen
  useEffect(() => {
    let frame = 0;
    let last = -1;
    let drawn = "";
    const f = fonts();
    void Promise.all([document.fonts.load(`400 40px ${f.loud}`), document.fonts.load(`600 40px ${f.plain}`)]).then(() => { drawn = ""; }, () => {});
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const v = video.current, el = over.current;
      if (!v || !el) return;
      const t = v.currentTime;
      if (!v.paused && t >= until.current) {
        v.pause();
        if (until.current >= to) v.currentTime = to;
      }
      const w = Math.round(el.clientWidth * devicePixelRatio), h = Math.round(el.clientHeight * devicePixelRatio);
      const showing = captionsAt(t);
      const key = `${w} ${h} ${mode} ${JSON.stringify(showing)}`;
      if (key !== drawn && w && h) {
        drawn = key;
        el.width = w;
        el.height = h;
        const ctx = el.getContext("2d");
        if (ctx) drawCaptions(ctx, w, h, showing, mode, f);
      }
      if (t === last) return;
      const share = Math.min(1, Math.max(0, (t - from) / (to - from)));
      if (bar.current) bar.current.value = String(t);
      if (head.current) head.current.style.left = `${share * 100}%`;
      if (time.current) time.current.textContent = `${clock(Math.max(0, t - from))} / ${clock(to - from)}`;
      setNow(lines.find((l) => t >= l.start && t < l.end)?.id ?? null);
      if (mode === "bad" && voices && !v.paused && t > last && t - last < 0.5) {
        const next = spoken.find((x) => x.start > last && x.start <= t);
        if (next) say(next.text, next.person, next.end - next.start);
      }
      last = t;
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [captionsAt, spoken, lines, mode, voices, from, to]);

  useEffect(() => () => { hush(); cancel.current?.abort(); }, []);

  const play = (start: number | null, end: number) => {
    const v = video.current;
    if (!v) return;
    until.current = end;
    hush();
    // A hair early, so a line that starts right there is seen starting
    if (start !== null) v.currentTime = Math.max(0, start - 0.05);
    void v.play().catch(() => {});
  };
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (!v.paused) v.pause();
    else play(v.currentTime >= to - 0.05 || v.currentTime < from - 0.1 ? from : null, to);
  };
  const seek = (t: number) => {
    if (!video.current) return;
    hush();
    until.current = to;
    video.current.currentTime = t;
  };

  const name = `${clip.name.replace(/\.[^.]*$/, "") || "video"} ${mode === "home" ? "lip reading" : "bad lip reading"}`;
  const save = async () => {
    const stop = new AbortController();
    cancel.current = stop;
    video.current?.pause();
    hush();
    setTrouble("");
    setSaving(0);
    try {
      const { blob, ending } = await saveVideo({ clip, from, to, mode, sound: sound[mode], captionsAt, fonts: fonts(), signal: stop.signal, onProgress: setSaving });
      download(blob, `${name}.${ending}`);
    } catch (err) {
      if (!stop.signal.aborted) setTrouble(err instanceof ClipError ? err.message : "Couldn’t save the video. Try again, or try Chrome.");
    } finally {
      setSaving(null);
    }
  };

  const missing = lines.filter((l) => ["waiting", "failed"].includes(reads[l.id]?.state ?? "waiting")).length;
  return (
    <main className={s.results} data-mode={mode}>
      <div className={s.watch}>
        <div className={s.screen} style={{ aspectRatio: `${clip.width} / ${clip.height}` }}>
          <video ref={video} src={`${clip.url}#t=${from}`} playsInline preload="auto" muted={!sound[mode]} onClick={toggle}
            onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); hush(); }} />
          <canvas ref={over} className={s.over} aria-hidden="true" />
        </div>
        <div className={s.controls}>
          <button type="button" className={s.play} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          </button>
          <input ref={bar} type="range" min={from} max={to} step={0.01} defaultValue={from} aria-label="Where in the clip" onChange={(e) => seek(Number(e.target.value))} />
          <span ref={time} className={s.time}>{clock(0)} / {clock(to - from)}</span>
        </div>
        <Lanes people={people} lines={lines} from={from} to={to} now={now} head={head} onPick={(l) => play(l.start, l.end + LINGER)} />
        <div className={s.toggles}>
          <button type="button" aria-pressed={sound[mode]} onClick={() => setSound({ ...sound, [mode]: !sound[mode] })}>
            {sound[mode] ? <Volume2 size={17} /> : <VolumeX size={17} />}Video’s own sound
          </button>
          {mode === "bad" && canSpeak() && (
            <button type="button" aria-pressed={voices} onClick={() => { setVoices(!voices); hush(); }}><Captions size={17} />Silly voices</button>
          )}
        </div>
      </div>

      <div className={s.script}>
        <div className={s.tabs} role="group" aria-label="Which version">
          {(["home", "bad"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} disabled={!!progress || saving !== null} onClick={() => { video.current?.pause(); setMode(m); }}>
              {m === "home" ? "What they said" : "Bad lip reading"}
            </button>
          ))}
        </div>

        {progress && (
          <div className={s.reading} role="status">
            <LoaderCircle size={18} className={s.spin} />
            <span>{progress.look ? `Watching ${clock(progress.look[0])} to ${clock(progress.look[1])}` : mode === "home" ? "Working out the words" : "Making things up"}</span>
            <progress value={progress.done} max={progress.total} aria-label="Lines done" />
            <button type="button" className={s.plain} onClick={onStop}>Stop</button>
          </div>
        )}
        {problem && <p className={s.problem} role="alert">{problem}</p>}

        {!started && !progress ? (
          <div className={s.none}>
            <p>{mode === "home" ? "Nobody’s read this one properly yet." : "Same mouths, all the wrong words."}</p>
            <button type="button" className={s.main} onClick={onRead}>{mode === "home" ? "Read what they said" : "Make the bad version"}</button>
          </div>
        ) : (
          <ol className={s.lines}>
            {lines.map((l) => (
              <LineCard key={l.id} line={l} mode={mode} from={from} read={reads[l.id]} name={people.find((p) => p.id === l.person)?.name.trim() || "Someone"} color={colorOf(same.get(l.person)!)} current={now === l.id}
                asking={asking === l.id} busy={!!progress || asking !== null}
                onPlay={() => play(l.start, l.end + LINGER)} onChange={(c) => onChange(l.id, c)} onAgain={() => onAgain(l)} />
            ))}
          </ol>
        )}
        {started && !progress && missing > 0 && (
          <button type="button" className={s.main} onClick={onRead}>{missing === lines.length ? "Try again" : missing === 1 ? "Read the last line" : `Read the other ${missing} lines`}</button>
        )}

        {spoken.length > 0 && !progress && (
          <div className={s.save}>
            {saving !== null ? (
              <>
                <progress value={saving} max={1} aria-label="Saving" />
                <span>Playing it through to save it. Keep this tab in front.</span>
                <button type="button" className={s.plain} onClick={() => cancel.current?.abort()}>Stop</button>
              </>
            ) : (
              <>
                {canSave() && <button type="button" className={s.main} onClick={() => void save()}><Download size={18} />Save the video</button>}
                <button type="button" className={s.plain} onClick={() => download(new Blob([srt(spoken, mode)], { type: "application/x-subrip" }), `${name}.srt`)}>Save subtitles</button>
              </>
            )}
            {trouble && <p className={s.problem} role="alert">{trouble}</p>}
            {mode === "bad" && saving === null && canSpeak() && <p className={s.small}>The silly voices only play here. Browsers don’t let a page record them, so the saved video has captions.</p>}
          </div>
        )}
        <button type="button" className={s.plain} disabled={!!progress || saving !== null} onClick={onBack}>Back to who’s talking</button>
      </div>
    </main>
  );
}

function LineCard({ line, mode, from, read, name, color, current, asking, busy, onPlay, onChange, onAgain }: {
  line: Line;
  mode: Mode;
  from: number;
  read: Read | undefined;
  name: string;
  color: string;
  current: boolean;
  asking: boolean;
  busy: boolean;
  onPlay: () => void;
  onChange: (change: Partial<Read>) => void;
  onAgain: () => void;
}) {
  const waiting = !read || read.state === "waiting";
  const picked = read?.own === null || read?.own === undefined ? read?.readings[read.pick] : undefined;
  return (
    <li className={s.line} data-current={current || undefined} style={{ "--who": color } as React.CSSProperties}>
      <div className={s.lineHead}>
        <button type="button" onClick={onPlay} aria-label={`Play ${name} at ${clock(line.start - from)}`}><Play size={13} fill="currentColor" />{name}</button>
        <span>{clock(line.start - from)}</span>
        {mode === "home" && picked && read?.state === "done" && <em data-sure={picked.sure}>{SURE[picked.sure]}</em>}
      </div>
      {waiting || asking ? (
        <div className={s.blank} aria-label="Being read" />
      ) : (
        <>
          <textarea rows={1} maxLength={300} aria-label={`What ${name} says`}
            value={read.own ?? (read.state === "done" ? read.readings[read.pick]?.text ?? "" : "")}
            placeholder={read.state === "silent" ? "Doesn’t look like talking. Type something if you know better." : "This one didn’t come back. Try it again, or type it."}
            onChange={(e) => onChange({ own: e.target.value })} />
          <div className={s.others}>
            {read.readings.length > 1 && read.readings.map((r, i) => (i === read.pick && read.own === null ? null : (
              <button key={r.text} type="button" onClick={() => onChange({ pick: i, own: null, state: "done" })}>{r.text}</button>
            )))}
            <button type="button" className={s.again} disabled={busy} onClick={onAgain}><RefreshCw size={14} />{mode === "home" ? "Look again" : "Another"}</button>
          </div>
        </>
      )}
    </li>
  );
}
