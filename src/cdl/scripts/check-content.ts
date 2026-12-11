// Checks Rig Ready content for mistakes a type checker can't see.
//
//   npx tsx src/cdl/scripts/check-content.ts                     all modules (via content/index.ts)
//   npx tsx src/cdl/scripts/check-content.ts src/cdl/content/modules/air-brakes.ts [more files…]
//
// Exits 1 if anything is wrong.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Block, Module, Question } from "../content/types";

const FIGURES = new Set([
  "stopping-distance", "triangles", "air-gauge", "air-system", "s-cam",
  "glad-hands", "fifth-wheel", "right-turn", "snub-braking", "placards",
]);
const BLOCK_TYPES = new Set(["p", "h", "list", "steps", "numbers", "callout", "table", "check", "figure"]);
const TONES = new Set(["tip", "warning", "remember", "test"]);
const NEEDS_FIXED = /\b(all|none|both|neither) of (the above|these)\b|^both\b|^neither\b|\b[A-D] and [A-D]\b/i;

const errors: string[] = [];
const warnings: string[] = [];
const seenIds = new Map<string, string>();

function checkText(where: string, text: unknown) {
  if (typeof text !== "string" || !text.trim()) errors.push(`${where}: empty text`);
  else if ((text.match(/\*\*/g) ?? []).length % 2) errors.push(`${where}: unbalanced ** in "${text.slice(0, 60)}…"`);
}

function checkQuestion(where: string, q: Question, mod: Module, lessonSlugs: Set<string>) {
  const at = `${where} ${q.id ?? "(no id)"}`;
  if (!q.id) errors.push(`${at}: missing id`);
  else if (seenIds.has(q.id)) errors.push(`${at}: duplicate id (also in ${seenIds.get(q.id)})`);
  else seenIds.set(q.id, mod.slug);
  checkText(`${at} q`, q.q);
  checkText(`${at} why`, q.why);
  if (!Array.isArray(q.choices) || q.choices.length < 3 || q.choices.length > 4) errors.push(`${at}: needs 3 or 4 choices`);
  else {
    q.choices.forEach((c, i) => checkText(`${at} choice ${i}`, c));
    if (new Set(q.choices.map((c) => c.trim().toLowerCase())).size !== q.choices.length) errors.push(`${at}: duplicate choices`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) errors.push(`${at}: answer index out of range`);
    if (!q.fixed && q.choices.some((c) => NEEDS_FIXED.test(c))) warnings.push(`${at}: a choice refers to the others; set fixed: true or reword`);
  }
  if (!lessonSlugs.has(q.lesson)) errors.push(`${at}: lesson "${q.lesson}" isn't a lesson in ${mod.slug}`);
}

function checkBlock(where: string, b: Block, mod: Module, lessonSlugs: Set<string>) {
  if (!BLOCK_TYPES.has(b.type)) return errors.push(`${where}: unknown block type "${(b as { type: string }).type}"`);
  switch (b.type) {
    case "p":
    case "h":
      return checkText(where, b.text);
    case "list":
      if (!b.items?.length) errors.push(`${where}: empty list`);
      return b.items?.forEach((t, i) => checkText(`${where}[${i}]`, t));
    case "steps":
      if (!b.items?.length) errors.push(`${where}: empty steps`);
      return b.items?.forEach((s, i) => { checkText(`${where}[${i}].title`, s.title); checkText(`${where}[${i}].text`, s.text); });
    case "numbers":
      if (!b.items?.length || b.items.length > 4) errors.push(`${where}: numbers needs 1–4 items`);
      return b.items?.forEach((n, i) => { checkText(`${where}[${i}].value`, n.value); checkText(`${where}[${i}].label`, n.label); });
    case "callout":
      if (!TONES.has(b.tone)) errors.push(`${where}: unknown callout tone "${b.tone}"`);
      return checkText(where, b.text);
    case "table":
      if (!b.head?.length || !b.rows?.length) errors.push(`${where}: table needs head and rows`);
      return b.rows?.forEach((r, i) => r.length !== b.head.length && errors.push(`${where} row ${i}: ${r.length} cells, head has ${b.head.length}`));
    case "check":
      return checkQuestion(`${where} check`, b.question, mod, lessonSlugs);
    case "figure":
      if (!FIGURES.has(b.figure)) errors.push(`${where}: unknown figure "${b.figure}"`);
      return;
  }
}

function checkModule(mod: Module, file: string) {
  const where = mod?.slug ?? file;
  if (!mod?.slug || !mod.title || !mod.short || !mod.blurb) return errors.push(`${file}: missing slug/title/short/blurb`);
  const lessonSlugs = new Set<string>();
  for (const l of mod.lessons ?? []) {
    if (lessonSlugs.has(l.slug)) errors.push(`${where}: duplicate lesson slug ${l.slug}`);
    lessonSlugs.add(l.slug);
  }
  if (!lessonSlugs.size) errors.push(`${where}: no lessons`);
  for (const l of mod.lessons ?? []) {
    checkText(`${where}/${l.slug} title`, l.title);
    checkText(`${where}/${l.slug} summary`, l.summary);
    if (!(l.minutes > 0)) errors.push(`${where}/${l.slug}: minutes must be > 0`);
    if (!l.blocks?.length) errors.push(`${where}/${l.slug}: no blocks`);
    l.blocks?.forEach((b, i) => checkBlock(`${where}/${l.slug} block ${i}`, b, mod, lessonSlugs));
  }
  (mod.questions ?? []).forEach((q) => checkQuestion(where, q, mod, lessonSlugs));
  (mod.cards ?? []).forEach((c, i) => { checkText(`${where} card ${i} front`, c.front); checkText(`${where} card ${i} back`, c.back); });

  const answers = (mod.questions ?? []).map((q) => q.answer);
  const spread = [0, 1, 2, 3].map((i) => answers.filter((a) => a === i).length);
  const perLesson = [...lessonSlugs].map((s) => `${s} ${(mod.questions ?? []).filter((q) => q.lesson === s).length}`);
  console.log(
    `${mod.slug}: ${mod.lessons.length} lessons, ${mod.questions.length} questions (answer spread ${spread.join("/")}), ${mod.cards.length} cards\n  questions per lesson: ${perLesson.join(", ")}`,
  );
}

async function main() {
  const files = process.argv.slice(2);
  if (files.length) {
    for (const f of files) {
      const imported = await import(pathToFileURL(resolve(f)).href);
      checkModule(imported.default?.default ?? imported.default, f);
    }
  } else {
    const { MODULES } = await import("../content/index");
    for (const m of MODULES as Module[]) checkModule(m, m.slug);
  }
  for (const w of warnings) console.warn(`warning: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  console.log(errors.length ? `\n${errors.length} error(s)` : "\nOK");
  process.exit(errors.length ? 1 : 0);
}

main();
