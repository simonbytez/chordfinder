// Small, serializable views of the content for client components, so pages
// pass only what they need instead of shipping every lesson to the browser.
import { EXAMS, MODULES, TRACKS, examBank, exitNumber, type Exam } from "./index";
import type { ExamId } from "./types";

export type LessonSummary = { slug: string; title: string; minutes: number; summary: string };

export type ModuleSummary = {
  slug: string;
  title: string;
  short: string;
  blurb: string;
  exit: number;
  exam?: ExamId;
  track: string;
  lessons: LessonSummary[];
  questions: number;
  cards: number;
};

export type ExamSummary = Exam & { bank: string[] };

export function moduleSummaries(): ModuleSummary[] {
  return MODULES.map((m) => ({
    slug: m.slug,
    title: m.title,
    short: m.short,
    blurb: m.blurb,
    exit: exitNumber(m),
    exam: m.exam,
    track: TRACKS.find((t) => t.modules.includes(m))?.id ?? "core",
    lessons: m.lessons.map(({ slug, title, minutes, summary }) => ({ slug, title, minutes, summary })),
    questions: m.questions.length,
    cards: m.cards.length,
  }));
}

export function examSummaries(): ExamSummary[] {
  return EXAMS.map((e) => ({ ...e, bank: examBank(e.id).map((q) => q.id) }));
}

export function trackSummaries() {
  return TRACKS.map((t) => ({ id: t.id, title: t.title, blurb: t.blurb, modules: t.modules.map((m) => m.slug) }));
}
