"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, BookOpen, Brain, Calendar, ClipboardCheck, FileText, Flame, Gauge, Layers, Pencil, Ruler, Route, Target, Wrench,
} from "lucide-react";
import type { ExamSummary, ModuleSummary } from "@cdl/content/summary";
import { daysUntil, rank, setProfile, streak, useHydrated, useProgress, type Progress } from "@cdl/lib/progress";
import { TruckGlyph } from "./TruckGlyph";
import { Bar, ExitSign, Ring, btn } from "./ui";

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Burning the midnight oil" : h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
}

function nextUp(modules: ModuleSummary[], p: Progress) {
  if (p.lastLesson && !p.lessons[p.lastLesson]) {
    const [m, l] = p.lastLesson.split("/");
    const mod = modules.find((x) => x.slug === m);
    const lesson = mod?.lessons.find((x) => x.slug === l);
    if (mod && lesson) return { mod, lesson, resume: true };
  }
  for (const mod of modules) for (const lesson of mod.lessons) if (!p.lessons[`${mod.slug}/${lesson.slug}`]) return { mod, lesson, resume: false };
  return null;
}

export function mastery(bank: string[], p: Progress) {
  if (!bank.length) return 0;
  return bank.filter((id) => p.qstats[id]?.last === 1).length / bank.length;
}

export function bestScore(examId: string, p: Progress) {
  const runs = p.exams.filter((e) => e.id === examId);
  return runs.length ? Math.max(...runs.map((e) => e.score / e.total)) : null;
}

function ProfileForm({ p, onDone }: { p: Progress; onDone: () => void }) {
  const [name, setName] = useState(p.name);
  const [date, setDate] = useState(p.testDate);
  return (
    <form
      className="mt-4 grid gap-3 rounded-xl bg-white/10 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        setProfile({ name: name.trim(), testDate: date });
        onDone();
      }}
    >
      <label className="grid gap-1 text-sm font-bold">
        What should we call you?
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={40}
          className="rounded-lg border-0 bg-white px-3 py-2.5 text-base font-semibold text-road placeholder:text-road/40" />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Test date (if you have one)
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border-0 bg-white px-3 py-2.5 text-base font-semibold text-road" />
      </label>
      <button type="submit" className={btn.amber}>Save</button>
    </form>
  );
}

function RoadProgress({ pct, permitAt }: { pct: number; permitAt: number }) {
  return (
    <div className="relative mt-8 mb-2">
      <div className="relative h-10 rounded-md bg-road">
        <div className="road-dash absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 opacity-80" />
        <div
          className="absolute -top-5 transition-[left] duration-700 ease-out"
          style={{ left: `calc(${Math.max(0, Math.min(1, pct)) * 100}% - ${pct > 0.5 ? 56 : 0}px)` }}
        >
          <TruckGlyph className={`h-9 w-14 text-amber drop-shadow ${pct > 0.5 ? "" : ""}`} />
        </div>
      </div>
      <div className="relative mt-2 flex justify-between text-[0.7rem] font-extrabold uppercase tracking-widest text-white/70">
        <span>Start</span>
        {/* Right-aligned to its marker so it never runs into "CDL" */}
        <span className="absolute top-0 pr-1.5 text-amber" style={{ right: `${(1 - permitAt) * 100}%` }}>
          Permit
        </span>
        <span>CDL</span>
      </div>
      <span className="absolute top-0 h-10 w-0.5 bg-amber/70" style={{ left: `${permitAt * 100}%` }} aria-hidden />
    </div>
  );
}

const TOOLS = [
  { href: "/cdl/learn", title: "Lessons", text: "Every section of the manual, in plain English.", Icon: BookOpen, color: "var(--sign)" },
  { href: "/cdl/tests", title: "Practice tests", text: "Full-length, timed like the real thing. 80% to pass.", Icon: ClipboardCheck, color: "var(--blue)" },
  { href: "/cdl/cards", title: "Flashcards", text: "Drill the numbers and terms until they stick.", Icon: Layers, color: "#8b5cf6" },
  { href: "/cdl/pre-trip", title: "Pre-trip trainer", text: "Walk the truck and learn every callout.", Icon: Route, color: "#e8710a" },
  { href: "/cdl/tools/air-brakes", title: "Air brake check", text: "Run the in-cab test on a simulated dash.", Icon: Gauge, color: "var(--bad)" },
  { href: "/cdl/tools/stopping", title: "Stopping distance", text: "See how far 55 mph really takes to stop.", Icon: Ruler, color: "#0e7490" },
  { href: "/cdl/review", title: "Weak spots", text: "Every question you've missed, ready to retry.", Icon: Target, color: "#be185d" },
  { href: "/cdl/docs", title: "Documents", text: "Paperwork checklist, official links, printable cheat sheets.", Icon: FileText, color: "var(--muted)" },
];

export function Dashboard({ modules, exams }: { modules: ModuleSummary[]; exams: ExamSummary[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  const [editing, setEditing] = useState(false);

  const roadMods = modules.filter((m) => m.track !== "endorsements");
  const coreMods = modules.filter((m) => m.track === "core");
  const count = (ms: ModuleSummary[]) => ms.reduce((n, m) => n + m.lessons.length, 0);
  const done = (ms: ModuleSummary[]) => ms.reduce((n, m) => n + m.lessons.filter((l) => p.lessons[`${m.slug}/${l.slug}`]).length, 0);
  const roadPct = count(roadMods) ? done(roadMods) / count(roadMods) : 0;
  const permitAt = count(roadMods) ? count(coreMods) / count(roadMods) : 0.8;
  const r = rank(p.miles);
  const s = streak(p);
  const until = daysUntil(p.testDate);
  const up = nextUp(modules, p);
  const core = exams.filter((e) => ["general", "air-brakes", "combination"].includes(e.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-sign p-5 text-white shadow-[inset_0_0_0_3px_rgba(255,255,255,.85),0_0_0_3px_var(--sign)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-white/70">{hydrated ? greeting() : "Welcome"}</p>
            <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-5xl">
              {hydrated && p.name ? `${p.name}, let's roll.` : "Let's get your CDL."}
            </h1>
            <p className="mt-2 max-w-xl text-white/80">
              {hydrated && p.miles > 0 ? (
                <>
                  You&apos;re a <strong className="text-amber">{r.title}</strong>
                  {r.next ? <> with {r.toNext.toLocaleString()} miles to {r.next}.</> : "."}
                </>
              ) : (
                "Lessons, quizzes and practice tests for the Class A CDL. Every lesson and right answer puts miles on your truck."
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Stat icon={<Route className="h-4 w-4" />} value={hydrated ? p.miles.toLocaleString() : "0"} label="miles" />
            <Stat icon={<Flame className="h-4 w-4" />} value={hydrated ? String(s) : "0"} label={s === 1 ? "day streak" : "day streak"} />
            {hydrated && until !== null && until >= 0 && <Stat icon={<Calendar className="h-4 w-4" />} value={String(until)} label={until === 1 ? "day to test" : "days to test"} />}
          </div>
        </div>
        <RoadProgress pct={hydrated ? roadPct : 0} permitAt={permitAt} />
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
          <span>
            {hydrated ? done(roadMods) : 0} of {count(roadMods)} lessons
          </span>
          <button type="button" onClick={() => setEditing((e) => !e)} className="inline-flex items-center gap-1 font-bold text-white/80 underline-offset-2 hover:text-white hover:underline">
            <Pencil className="h-3.5 w-3.5" /> {hydrated && (p.name || p.testDate) ? "Edit name & test date" : "Add your name & test date"}
          </button>
        </div>
        {editing && <ProfileForm p={p} onDone={() => setEditing(false)} />}
      </section>

      {/* Keep rolling */}
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">{up?.resume ? "Pick up where you left off" : "Up next"}</h2>
          {up ? (
            <Link href={`/cdl/learn/${up.mod.slug}/${up.lesson.slug}`} className="group mt-3 flex items-center gap-4">
              <ExitSign n={up.mod.exit} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-muted">{up.mod.title}</span>
                <span className="block text-xl font-extrabold leading-tight group-hover:text-sign">{up.lesson.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{up.lesson.minutes} min read</span>
              </span>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber text-road transition group-hover:translate-x-1">
                <ArrowRight className="h-5 w-5" />
              </span>
            </Link>
          ) : (
            <p className="mt-3 text-lg font-bold">Every lesson done. Now hammer the practice tests until you pass them every time.</p>
          )}
        </div>
        <Link href="/cdl/review" className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-5 hover:border-sign/40">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-bad-soft text-bad">
            <Brain className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Weak spots</span>
            <span className="block text-lg font-extrabold leading-tight">
              {hydrated ? Object.values(p.qstats).filter((q) => q.last === 0).length : 0} questions to retry
            </span>
            <span className="block text-sm text-muted">Missed questions come back here until you get them right.</span>
          </span>
          <ArrowRight className="h-5 w-5 text-muted transition group-hover:translate-x-1" />
        </Link>
      </section>

      {/* Readiness */}
      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight">Permit test readiness</h2>
          <Link href="/cdl/tests" className="text-sm font-bold text-sign hover:underline">All tests</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {core.map((e) => {
            const m = hydrated ? mastery(e.bank, p) : 0;
            const best = hydrated ? bestScore(e.id, p) : null;
            return (
              <Link key={e.id} href={`/cdl/tests/${e.id}`} className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 hover:border-sign/40">
                <Ring pct={m} size={64} color={m >= 0.8 ? "var(--good)" : "var(--sign)"}>
                  <span className="font-mono text-sm font-bold">{Math.round(m * 100)}%</span>
                </Ring>
                <span className="min-w-0">
                  <span className="block font-extrabold leading-tight group-hover:text-sign">{e.title}</span>
                  <span className="block text-sm text-muted">{e.count} questions · need {Math.ceil(e.count * 0.8)}</span>
                  <span className="mt-0.5 block text-sm font-bold">{best === null ? "No practice test yet" : `Best: ${Math.round(best * 100)}%`}</span>
                </span>
              </Link>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted">The ring shows how much of each question bank you&apos;ve answered right on your latest try.</p>
      </section>

      {/* Tools */}
      <section className="mt-8">
        <h2 className="mb-3 text-2xl font-extrabold tracking-tight">Your toolbox</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map(({ href, title, text, Icon, color }) => (
            <Link key={href} href={href} className="group rounded-2xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-sign/40 hover:shadow-sm">
              <span className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: color }}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-3 block font-extrabold group-hover:text-sign">{title}</span>
              <span className="mt-0.5 block text-sm leading-snug text-muted">{text}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Module progress */}
      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight">The route</h2>
          <Link href="/cdl/learn" className="text-sm font-bold text-sign hover:underline">Open the map</Link>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {modules.map((m) => {
            const d = m.lessons.filter((l) => p.lessons[`${m.slug}/${l.slug}`]).length;
            const pct = hydrated ? d / m.lessons.length : 0;
            return (
              <Link key={m.slug} href={`/cdl/learn/${m.slug}`} className="group flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5 hover:border-sign/40">
                <ExitSign n={m.exit} size="sm" done={pct === 1} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-bold group-hover:text-sign">{m.title}</span>
                    <span className="shrink-0 font-mono text-xs text-muted">
                      {hydrated ? d : 0}/{m.lessons.length}
                    </span>
                  </span>
                  <Bar pct={pct} className="mt-1.5" color={pct === 1 ? "var(--good)" : "var(--sign)"} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <p className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-muted md:hidden">
        <Wrench className="h-3.5 w-3.5" /> Progress saves on this device.
      </p>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="min-w-[4.5rem] rounded-xl bg-white/12 px-3 py-2 text-center ring-1 ring-white/20">
      <div className="flex items-center justify-center gap-1 text-amber">{icon}</div>
      <div className="font-mono text-xl font-bold leading-tight">{value}</div>
      <div className="text-[0.65rem] font-bold uppercase tracking-wider text-white/70">{label}</div>
    </div>
  );
}
