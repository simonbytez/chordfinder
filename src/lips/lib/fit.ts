// How well some words match the mouth shapes that were measured. It's rough:
// English spelling stands in for sounds, and most consonants happen where lips
// don't show. But lips really do have to close for p, b and m, so it catches
// words that can't be right.
import type { Beat, Shape } from "./types";

const RULES: [RegExp, Shape | null][] = [
  [/^(?:mb|mp|pp|bb|mm|p(?!h)|b|m)/, "closed"],
  [/^(?:ph|ff|f|v)/, "tuck"],
  [/^(?:tion|sion)/, "round"],
  [/^(?:wh|w|qu)/, "round"],
  [/^(?:sh|ch|j)/, "round"],
  [/^(?:igh|ie(?!t)|ai|ay|ey|ei)/, "wide"],
  [/^(?:ee|ea|ie)/, "wide"],
  [/^(?:oo|ou|ow|oa|oe|ew|ue|ui|oi|oy|au|aw)/, "round"],
  [/^(?:ar|a)/, "open"],
  [/^(?:o|u(?=[^aeiou]e))/, "round"],
  [/^(?:i|e|y)/, "wide"],
  [/^u/, "half"],
  [/^[a-z']/, null],
];

const SAYS_ITS_E = new Set(["maybe", "recipe", "karate", "coyote", "cafe"]);

/** The lip shapes a piece of text goes through, or null if it isn't in letters this knows. */
export function shapesIn(text: string): Shape[] | null {
  const plain = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’‘]/g, "'");
  if (/[^\u0000-\u024f\u2010-\u2027\s]/.test(plain)) return null;
  const out: Shape[] = [];
  for (const word of plain.match(/[a-z']+/g) ?? []) {
    // A silent e at the end, as in "make" but not "me" or "the"
    let rest = word.length > 3 && /[^aeiou]e$/.test(word) && !SAYS_ITS_E.has(word) ? word.slice(0, -1) : word;
    while (rest) {
      const rule = RULES.find(([re]) => re.test(rest));
      if (!rule) {
        rest = rest.slice(1);
        continue;
      }
      const length = rule[0].exec(rest)![0].length;
      if (rule[1] && out[out.length - 1] !== rule[1]) out.push(rule[1]);
      rest = rest.slice(length);
    }
  }
  return out;
}

const VOWELS = ["round", "wide", "open", "half"];
function alike(a: Shape, b: Shape): number {
  if (a === b) return 1;
  if (a === "half" || b === "half") return VOWELS.includes(a) && VOWELS.includes(b) ? 0.7 : 0;
  if ((a === "closed" && b === "tuck") || (a === "tuck" && b === "closed")) return 0.6;
  if (VOWELS.includes(a) && VOWELS.includes(b)) return 0.35;
  return -0.6;
}
/** Skipping a shape. A closing that's missing, or that nothing explains, counts for much more. */
const skip = (s: Shape) => (s === "closed" ? -0.55 : s === "tuck" ? -0.3 : -0.1);

export function fit(text: string, beats: Beat[]): number | null {
  const said = shapesIn(text);
  if (!said || said.length < 2) return null;
  const seen = beats.map((b) => b.shape);
  // Mouths are shut before and after talking too, and that says nothing about the words
  while (seen[0] === "closed") seen.shift();
  while (seen[seen.length - 1] === "closed") seen.pop();
  if (seen.length < 3) return null;
  // A word that starts or ends in p, b or m closes the lips there, which was just trimmed off
  if (said[0] === "closed") said.shift();
  if (said[said.length - 1] === "closed") said.pop();
  if (!said.length) return null;

  let row = [0];
  seen.forEach((s, j) => row.push(row[j] + skip(s)));
  for (const s of said) {
    const next = [row[0] + skip(s)];
    seen.forEach((v, j) => next.push(Math.max(row[j] + alike(s, v), row[j + 1] + skip(s), next[j] + skip(v))));
    row = next;
  }
  const best = Math.min(said.length, seen.length);
  const score = row[row.length - 1] / best;
  // Words that would have to be said impossibly fast or slowly can't be right either
  const seconds = beats.length ? beats[beats.length - 1].end - beats[0].start : 0;
  const vowels = said.filter((s) => VOWELS.includes(s)).length;
  const pace = seconds ? vowels / seconds : 4;
  const off = pace > 8 ? 0.35 : pace < 0.8 ? 0.25 : 0;
  return Math.max(0, Math.min(1, score - off));
}
