"use client";

// Everything Rig Ready remembers lives in one object in localStorage, on this
// device only. There's no account: open the site on the phone you study on.
import { useSyncExternalStore } from "react";
import type { ExamId } from "@cdl/content/types";

export type QStat = { r: number; w: number; last: 0 | 1; at: number };

export type Progress = {
  v: 1;
  name: string;
  testDate: string; // yyyy-mm-dd, or ""
  lessons: Record<string, number>; // "module/lesson" → completed at
  lastLesson: string; // "module/lesson"
  quizzes: Record<string, { best: number; last: number; at: number }>; // module slug → percent
  exams: { id: ExamId; score: number; total: number; at: number }[];
  qstats: Record<string, QStat>; // question id → record
  cards: Record<string, number>; // card key → Leitner box 0–4
  checks: Record<string, boolean>; // paperwork checklist, pre-trip practice, etc.
  days: string[]; // local dates with any study, newest last
  miles: number;
};

const KEY = "rigready:v1";

const EMPTY: Progress = {
  v: 1,
  name: "",
  testDate: "",
  lessons: {},
  lastLesson: "",
  quizzes: {},
  exams: [],
  qstats: {},
  cards: {},
  checks: {},
  days: [],
  miles: 0,
};

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Progress) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: progress lasts until the tab closes.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The saved progress. Renders as empty on the server and during hydration. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** True once the browser's saved progress has loaded (false during server render and hydration). */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Apply a change, stamp today as a study day, and add any miles earned. */
export function update(change: (p: Progress) => Partial<Progress>, miles = 0) {
  const p = read();
  const t = today();
  const days = p.days.at(-1) === t ? p.days : [...p.days, t].slice(-120);
  write({ ...p, ...change(p), days, miles: p.miles + miles });
}

export function setProfile(fields: Partial<Pick<Progress, "name" | "testDate">>) {
  const p = read();
  write({ ...p, ...fields });
}

export function resetProgress() {
  write(EMPTY);
}

// ── Actions ────────────────────────────────────────────────────────────────

export const MILES = { lesson: 50, correct: 5, quizPass: 75, examPass: 250, card: 2 };

export function completeLesson(moduleSlug: string, lessonSlug: string) {
  const key = `${moduleSlug}/${lessonSlug}`;
  const first = !read().lessons[key];
  update((p) => ({ lessons: { ...p.lessons, [key]: p.lessons[key] ?? Date.now() }, lastLesson: key }), first ? MILES.lesson : 0);
}

export function visitLesson(moduleSlug: string, lessonSlug: string) {
  const key = `${moduleSlug}/${lessonSlug}`;
  if (read().lastLesson === key) return;
  const p = read();
  write({ ...p, lastLesson: key });
}

export function recordAnswer(id: string, correct: boolean) {
  update(
    (p) => {
      const s = p.qstats[id] ?? { r: 0, w: 0, last: 0, at: 0 };
      return { qstats: { ...p.qstats, [id]: { r: s.r + (correct ? 1 : 0), w: s.w + (correct ? 0 : 1), last: correct ? 1 : 0, at: Date.now() } } };
    },
    correct ? MILES.correct : 0,
  );
}

export function recordQuiz(moduleSlug: string, pct: number) {
  const prev = read().quizzes[moduleSlug];
  update(
    (p) => ({ quizzes: { ...p.quizzes, [moduleSlug]: { best: Math.max(prev?.best ?? 0, pct), last: pct, at: Date.now() } } }),
    pct >= 80 && (prev?.best ?? 0) < 80 ? MILES.quizPass : 0,
  );
}

export function recordExam(id: ExamId, score: number, total: number) {
  const passed = score / total >= 0.8;
  update((p) => ({ exams: [...p.exams, { id, score, total, at: Date.now() }].slice(-200) }), passed ? MILES.examPass : 0);
}

export function rateCard(key: string, gotIt: boolean) {
  update((p) => ({ cards: { ...p.cards, [key]: gotIt ? Math.min(4, (p.cards[key] ?? 0) + 1) : 0 } }), gotIt ? MILES.card : 0);
}

export function setCheck(key: string, value: boolean) {
  const p = read();
  write({ ...p, checks: { ...p.checks, [key]: value } });
}

// ── Derived ────────────────────────────────────────────────────────────────

export function streak(p: Progress): number {
  if (!p.days.length) return 0;
  const set = new Set(p.days);
  const d = new Date();
  const fmt = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  // A streak survives until the end of the day after the last study day.
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(fmt(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const RANKS = [
  { miles: 0, title: "Permit Hopeful" },
  { miles: 300, title: "Yard Jockey" },
  { miles: 1000, title: "Rookie Driver" },
  { miles: 2500, title: "Road Warrior" },
  { miles: 5000, title: "Big Wheel" },
  { miles: 9000, title: "Million Miler" },
];

export function rank(miles: number) {
  let i = 0;
  while (i + 1 < RANKS.length && miles >= RANKS[i + 1].miles) i++;
  const next = RANKS[i + 1];
  return {
    title: RANKS[i].title,
    next: next?.title ?? null,
    toNext: next ? next.miles - miles : 0,
    pct: next ? (miles - RANKS[i].miles) / (next.miles - RANKS[i].miles) : 1,
  };
}

export function daysUntil(date: string): number | null {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}
