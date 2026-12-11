"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw, Target, Timer, X } from "lucide-react";
import type { ExamId, Question } from "@cdl/content/types";
import { ask, pickBalanced, type Asked } from "@cdl/lib/quiz";
import { recordAnswer, recordExam, recordQuiz } from "@cdl/lib/progress";
import { Confetti, makeConfetti, type Piece } from "./Confetti";
import { Rich } from "./Rich";
import { TruckGlyph } from "./TruckGlyph";
import { btn } from "./ui";

export type QuizKind = { type: "quiz"; moduleSlug: string } | { type: "exam"; examId: ExamId } | { type: "review" };
type Mode = "study" | "exam";
const LETTERS = "ABCD";

export function QuizRunner({
  title,
  kicker,
  banks,
  count,
  pass = 0.8,
  defaultMode,
  kind,
  back,
  intro,
}: {
  title: string;
  kicker?: string;
  banks: Question[][];
  count: number;
  pass?: number;
  defaultMode: Mode;
  kind: QuizKind;
  back: { href: string; label: string };
  intro?: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"intro" | "run" | "done">("intro");
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [items, setItems] = useState<Asked[]>([]);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [i, setI] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [burst, setBurst] = useState<{ id: number; pieces: Piece[] } | null>(null);
  const total = Math.min(count, banks.reduce((n, b) => n + b.length, 0));

  function start(questions?: Question[]) {
    const qs = questions ?? pickBalanced(banks, count);
    setItems(qs.map(ask));
    setPicks(qs.map(() => null));
    setI(0);
    setStartedAt(Date.now());
    setPhase("run");
    window.scrollTo({ top: 0 });
  }

  const finish = useCallback(
    (finalPicks: (number | null)[]) => {
      const right = items.filter((it, k) => finalPicks[k] === it.answer).length;
      if (mode === "exam") items.forEach((it, k) => recordAnswer(it.q.id, finalPicks[k] === it.answer));
      if (kind.type === "quiz") recordQuiz(kind.moduleSlug, Math.round((right / items.length) * 100));
      if (kind.type === "exam" && items.length === total) recordExam(kind.examId, right, items.length);
      setElapsed(Date.now() - startedAt);
      setPhase("done");
      if (right / items.length >= pass) {
        const pieces = makeConfetti();
        setBurst((b) => ({ id: (b?.id ?? 0) + 1, pieces }));
      }
      window.scrollTo({ top: 0 });
    },
    [items, mode, kind, total, startedAt, pass],
  );

  const choose = useCallback(
    (choice: number) => {
      if (phase !== "run") return;
      if (mode === "study" && picks[i] !== null) return;
      const next = [...picks];
      next[i] = choice;
      setPicks(next);
      if (mode === "study") recordAnswer(items[i].q.id, choice === items[i].answer);
    },
    [phase, mode, picks, i, items],
  );

  const advance = useCallback(() => {
    if (picks[i] === null) return;
    if (i + 1 < items.length) setI(i + 1);
    else finish(picks);
  }, [picks, i, items.length, finish]);

  useEffect(() => {
    if (phase !== "run") return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const n = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (n >= 0 && n < (items[i]?.choices.length ?? 0)) {
        e.preventDefault();
        choose(n);
      } else if (k === "enter") {
        e.preventDefault();
        advance();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, i, items, choose, advance]);

  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <Link href={back.href} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-sign">
          <ArrowLeft className="h-4 w-4" /> {back.label}
        </Link>
        {kicker && <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sign">{kicker}</p>}
        <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        {intro && <div className="mt-3 text-[1.05rem] leading-relaxed text-muted">{intro}</div>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Fact label="Questions" value={String(total)} />
          <Fact label="To pass" value={`${Math.ceil(total * pass)} right (${Math.round(pass * 100)}%)`} />
        </div>
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-extrabold">How do you want to take it?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["study", "Study mode", "See the answer and why after every question.", Eye],
                ["exam", "Test mode", "No hints. Your score comes at the end, like the real test.", Timer],
              ] as const
            ).map(([value, label, text, Icon]) => (
              <label
                key={value}
                className="flex cursor-pointer gap-3 rounded-2xl border-2 border-line bg-card p-4 has-[:checked]:border-sign has-[:checked]:bg-sign-soft"
              >
                <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="sr-only" />
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-sign" />
                <span>
                  <span className="block font-extrabold">{label}</span>
                  <span className="block text-sm leading-snug text-muted">{text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" onClick={() => start()} disabled={!total} className={`${btn.primary} mt-8 w-full text-lg`}>
          Start <ArrowRight className="h-5 w-5" />
        </button>
        <p className="mt-3 text-center text-xs text-muted">Tip: on a keyboard, press 1–4 to answer and Enter to go on.</p>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <Results
        items={items}
        picks={picks}
        pass={pass}
        title={title}
        elapsed={elapsed}
        back={back}
        burst={burst}
        onRetry={() => start()}
        onRetryMissed={(qs) => start(qs)}
      />
    );
  }

  const it = items[i];
  const pick = picks[i];
  const revealed = mode === "study" && pick !== null;
  const answeredCount = picks.filter((x) => x !== null).length;
  const rightSoFar = items.filter((x, k) => picks[k] === x.answer).length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:py-8">
      <div className="mb-5 flex items-center justify-between gap-3 text-sm font-bold text-muted">
        <Link href={back.href} className="inline-flex items-center gap-1 hover:text-bad">
          <X className="h-4 w-4" /> Quit
        </Link>
        <span className="font-mono">
          {i + 1} / {items.length}
        </span>
        <span className="font-mono">{mode === "study" ? `${rightSoFar} right` : `${answeredCount} answered`}</span>
      </div>
      <QuizRoad pct={(i + (revealed || (mode === "exam" && pick !== null) ? 1 : 0)) / items.length} />

      <div key={i} className="animate-rise mt-6">
        <h2 className="text-[1.3rem] font-extrabold leading-snug sm:text-[1.45rem]">
          <Rich text={it.q.q} />
        </h2>
        <div className="mt-5 grid gap-2.5">
          {it.choices.map((c, k) => {
            const state = revealed ? (k === it.answer ? "right" : k === pick ? "wrong" : "dim") : k === pick ? "picked" : "idle";
            return (
              <button
                key={k}
                type="button"
                onClick={() => choose(k)}
                disabled={revealed}
                data-state={state}
                className="group flex items-start gap-3 rounded-2xl border-2 border-line bg-card px-4 py-3.5 text-left text-[1.02rem] leading-snug transition enabled:hover:border-sign/60 enabled:active:scale-[.99] data-[state=dim]:opacity-50 data-[state=picked]:border-sign data-[state=picked]:bg-sign-soft data-[state=right]:border-good data-[state=right]:bg-good-soft data-[state=wrong]:animate-shake data-[state=wrong]:border-bad data-[state=wrong]:bg-bad-soft"
              >
                <span className="mt-px grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-paper font-mono text-sm font-bold group-data-[state=picked]:bg-sign group-data-[state=picked]:text-white">
                  {state === "right" ? <Check className="h-4 w-4 text-good" /> : state === "wrong" ? <X className="h-4 w-4 text-bad" /> : LETTERS[k]}
                </span>
                <span className="pt-0.5">
                  <Rich text={c} />
                </span>
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className={`animate-rise mt-4 rounded-2xl border-2 p-4 ${pick === it.answer ? "border-good/40 bg-good-soft" : "border-bad/40 bg-bad-soft"}`}>
            <p className={`font-extrabold ${pick === it.answer ? "text-good" : "text-bad"}`}>{pick === it.answer ? "Correct!" : "Not quite."}</p>
            <p className="mt-1 leading-relaxed">
              <Rich text={it.q.why} />
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {mode === "exam" && i > 0 && (
          <button type="button" onClick={() => setI(i - 1)} className={btn.ghost}>
            <ArrowLeft className="h-5 w-5" /> Back
          </button>
        )}
        <button type="button" onClick={advance} disabled={pick === null} className={`${btn.primary} flex-1`}>
          {i + 1 < items.length ? "Next" : mode === "exam" ? "Finish test" : "See results"} <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="text-xs font-extrabold uppercase tracking-widest text-muted">{label}</div>
      <div className="mt-1 text-lg font-extrabold">{value}</div>
    </div>
  );
}

function QuizRoad({ pct }: { pct: number }) {
  return (
    <div className="relative h-6 rounded-md bg-road" role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="road-dash absolute inset-x-2 top-1/2 h-[3px] -translate-y-1/2 opacity-70" />
      <div className="absolute inset-y-0 left-0 rounded-md bg-sign/35 transition-[width] duration-500" style={{ width: `${pct * 100}%` }} />
      <div className="absolute -top-3 transition-[left] duration-500 ease-out" style={{ left: `calc(${pct * 100}% - ${pct * 44}px)` }}>
        <TruckGlyph className="h-7 w-11 text-amber drop-shadow" />
      </div>
    </div>
  );
}

function Results({
  items, picks, pass, title, elapsed, back, burst, onRetry, onRetryMissed,
}: {
  items: Asked[];
  picks: (number | null)[];
  pass: number;
  title: string;
  elapsed: number;
  back: { href: string; label: string };
  burst: { id: number; pieces: Piece[] } | null;
  onRetry: () => void;
  onRetryMissed: (qs: Question[]) => void;
}) {
  const right = items.filter((it, k) => picks[k] === it.answer).length;
  const pct = right / items.length;
  const passed = pct >= pass;
  const missed = useMemo(() => items.map((it, k) => ({ it, pick: picks[k] })).filter((x) => x.pick !== x.it.answer), [items, picks]);
  const mins = Math.floor(elapsed / 60000);
  const secs = Math.round((elapsed % 60000) / 1000);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      {burst && <Confetti key={burst.id} pieces={burst.pieces} />}
      <p className="text-center text-xs font-extrabold uppercase tracking-[0.18em] text-muted">{title}</p>
      <div className="relative mt-4 rounded-3xl border border-line bg-card px-6 py-8 text-center">
        <div className="font-mono text-6xl font-bold tracking-tight">
          {right}
          <span className="text-3xl text-muted">/{items.length}</span>
        </div>
        <div className="mt-1 text-lg font-bold text-muted">
          {Math.round(pct * 100)}% · {mins > 0 ? `${mins}m ` : ""}
          {secs}s
        </div>
        <div
          className={`animate-stamp mx-auto mt-5 inline-block rounded-lg border-4 px-5 py-1.5 text-2xl font-extrabold uppercase tracking-[0.15em] ${passed ? "border-good text-good" : "border-bad text-bad"}`}
        >
          {passed ? "Passed" : "Not yet"}
        </div>
        <p className="mx-auto mt-4 max-w-md text-muted">
          {passed
            ? pct === 1
              ? "A perfect score. That's what the real one should feel like."
              : `You needed ${Math.ceil(items.length * pass)}. Keep it up and the real test will feel familiar.`
            : `You needed ${Math.ceil(items.length * pass)}. Go over the ones you missed below, then try again.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetry} className={btn.primary}>
            <RotateCcw className="h-5 w-5" /> New set
          </button>
          {missed.length > 0 && (
            <button type="button" onClick={() => onRetryMissed(missed.map((m) => m.it.q))} className={btn.ghost}>
              <Target className="h-5 w-5" /> Retry the {missed.length} missed
            </button>
          )}
          <Link href={back.href} className={btn.ghost}>
            {back.label}
          </Link>
        </div>
      </div>

      {missed.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-extrabold">What you missed</h2>
          <ol className="grid gap-4">
            {missed.map(({ it, pick }, k) => (
              <li key={`${it.q.id}#${k}`} className="rounded-2xl border border-line bg-card p-5">
                <p className="font-extrabold leading-snug">
                  <Rich text={it.q.q} />
                </p>
                {pick !== null && pick !== undefined && (
                  <p className="mt-3 flex gap-2 text-[0.95rem] text-bad">
                    <X className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <span className="font-bold">You said:</span> <Rich text={it.choices[pick]} />
                    </span>
                  </p>
                )}
                <p className="mt-1.5 flex gap-2 text-[0.95rem] text-good">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <span className="font-bold">Answer:</span> <Rich text={it.choices[it.answer]} />
                  </span>
                </p>
                <p className="mt-3 rounded-xl bg-paper p-3 text-[0.95rem] leading-relaxed">
                  <Rich text={it.q.why} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
