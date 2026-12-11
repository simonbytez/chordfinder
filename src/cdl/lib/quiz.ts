import type { Question } from "@cdl/content/types";

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A question as asked: choices in display order, with the correct one's new index. */
export type Asked = { q: Question; choices: string[]; answer: number };

export function ask(q: Question): Asked {
  if (q.fixed) return { q, choices: q.choices, answer: q.answer };
  const order = shuffle(q.choices.map((_, i) => i));
  return { q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) };
}

/**
 * Pick `count` questions from several banks, in proportion to each bank's
 * size, so a practice test covers every module the way the real one does.
 */
export function pickBalanced(banks: Question[][], count: number): Question[] {
  const total = banks.reduce((n, b) => n + b.length, 0);
  if (total <= count) return shuffle(banks.flat());
  const quotas = banks.map((b) => (b.length / total) * count);
  const take = quotas.map(Math.floor);
  // Hand out the leftovers to the banks with the largest remainders.
  const order = quotas.map((q, i) => [q - Math.floor(q), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; take.reduce((a, b) => a + b, 0) < count; k++) take[order[k % order.length][1]]++;
  return shuffle(banks.flatMap((b, i) => shuffle(b).slice(0, take[i])));
}
