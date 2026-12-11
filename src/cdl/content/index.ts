// Every module, in study order, plus the official tests they prepare for.
import type { ExamId, Lesson, Module, Question } from "./types";
import gettingYourCdl from "./modules/getting-your-cdl";
import inspection from "./modules/inspection";
import basicControl from "./modules/basic-control";
import speedAndSpace from "./modules/speed-and-space";
import toughConditions from "./modules/tough-conditions";
import emergencies from "./modules/emergencies";
import fitToDrive from "./modules/fit-to-drive";
import cargo from "./modules/cargo";
import airBrakes from "./modules/air-brakes";
import combination from "./modules/combination";
import skillsTest from "./modules/skills-test";
import lifeOnTheRoad from "./modules/life-on-the-road";
import tankers from "./modules/tankers";
import doublesTriples from "./modules/doubles-triples";
import hazmat from "./modules/hazmat";

export const MODULES: Module[] = [
  gettingYourCdl,
  inspection,
  basicControl,
  speedAndSpace,
  toughConditions,
  emergencies,
  fitToDrive,
  cargo,
  airBrakes,
  combination,
  skillsTest,
  lifeOnTheRoad,
  tankers,
  doublesTriples,
  hazmat,
];

export type Track = { id: string; title: string; blurb: string; modules: Module[] };

const bySlug = (slugs: string[]) => slugs.map((s) => MODULES.find((m) => m.slug === s)!).filter(Boolean);

export const TRACKS: Track[] = [
  {
    id: "core",
    title: "Class A: the knowledge tests",
    blurb: "Everything on the General Knowledge, Air Brakes and Combination Vehicles tests. Pass these three and you get your permit.",
    modules: bySlug(["getting-your-cdl", "inspection", "basic-control", "speed-and-space", "tough-conditions", "emergencies", "fit-to-drive", "cargo", "air-brakes", "combination"]),
  },
  {
    id: "skills",
    title: "Behind the wheel",
    blurb: "The three-part skills test, and the rules you'll live by once you're hired.",
    modules: bySlug(["skills-test", "life-on-the-road"]),
  },
  {
    id: "endorsements",
    title: "Endorsements",
    blurb: "Extra tests that open up better-paying loads. Worth it once the core is solid.",
    modules: bySlug(["tankers", "doubles-triples", "hazmat"]),
  },
];

/** Exit numbers, like the green signs: module 1 is Exit 1. */
export function exitNumber(m: Module): number {
  return MODULES.indexOf(m) + 1;
}

export function getModule(slug: string): Module | undefined {
  return MODULES.find((m) => m.slug === slug);
}

export function getLesson(m: Module, slug: string): Lesson | undefined {
  return m.lessons.find((l) => l.slug === slug);
}

/** The lesson after this one, crossing into the next module when needed. */
export function nextLesson(m: Module, l: Lesson): { module: Module; lesson: Lesson } | null {
  const i = m.lessons.indexOf(l);
  if (i + 1 < m.lessons.length) return { module: m, lesson: m.lessons[i + 1] };
  const next = MODULES[MODULES.indexOf(m) + 1];
  return next ? { module: next, lesson: next.lessons[0] } : null;
}

export type Exam = {
  id: ExamId;
  title: string;
  count: number;
  who: string;
  blurb: string;
};

export const PASS = 0.8;

export const EXAMS: Exam[] = [
  { id: "general", title: "General Knowledge", count: 50, who: "Every CDL", blurb: "Inspection, safe driving, emergencies, cargo and the licensing rules." },
  { id: "air-brakes", title: "Air Brakes", count: 25, who: "Class A (or you get an air brake restriction)", blurb: "Every part of the air system, the in-cab check, and braking technique." },
  { id: "combination", title: "Combination Vehicles", count: 20, who: "Class A", blurb: "Rollovers, trailer air brakes, and coupling and uncoupling." },
  { id: "tanker", title: "Tank Vehicles", count: 20, who: "N endorsement", blurb: "Surge, baffles, high centers of gravity and tank inspection." },
  { id: "doubles", title: "Doubles & Triples", count: 20, who: "T endorsement", blurb: "Crack-the-whip, converter dollies, and coupling twin trailers." },
  { id: "hazmat", title: "Hazardous Materials", count: 30, who: "H endorsement", blurb: "Hazard classes, shipping papers, placards, loading and emergencies." },
];

export function getExam(id: string): Exam | undefined {
  return EXAMS.find((e) => e.id === id);
}

export function examModules(id: ExamId): Module[] {
  return MODULES.filter((m) => m.exam === id);
}

export function examBank(id: ExamId): Question[] {
  return examModules(id).flatMap((m) => m.questions);
}

/** Bank questions plus each lesson's inline checks, by id. */
export const QUESTION_INDEX: Map<string, { q: Question; module: Module }> = new Map(
  MODULES.flatMap((m) => [
    ...m.questions.map((q) => [q.id, { q, module: m }] as const),
    ...m.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === "check" ? [[b.question.id, { q: b.question, module: m }] as const] : []))),
  ]),
);
