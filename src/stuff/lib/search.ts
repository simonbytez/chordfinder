// Finding things. A search is words, which all have to match somewhere, plus
// shortcuts: #tag, in:garage, >100, <50, is:lent, no:price.
import { conditionLabel, statusLabel } from "./categories";
import { latest, owned, placeAndInside, placeName, worth } from "./items";
import type { Item, Place } from "./types";

export type Query = {
  words: string[];
  tags: string[];
  places: string[];
  is: string[];
  no: string[];
  min: number | null;
  max: number | null;
};

/** Lowercase with the accents off, so "cafe" finds "Café". */
export const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const IS = ["lent", "selling", "sold", "gone", "fav", "overdue"];
const NO = ["price", "photo", "place", "category", "serial"];

export function readQuery(text: string): Query {
  const q: Query = { words: [], tags: [], places: [], is: [], no: [], min: null, max: null };
  // A shortcut's value, or a phrase, can be in quotes: in:"living room"
  for (const [part] of text.matchAll(/(?:[a-z]+:)?"[^"]*"|\S+/gi)) {
    const word = plain(part.replace(/"/g, "")).trim();
    if (!word) continue;
    const amount = /^([<>])\$?([\d,]+(?:\.\d+)?)$/.exec(word);
    const pair = /^(in|tag|is|no):(.+)$/.exec(word);
    if (amount) {
      const n = Number(amount[2].replace(/,/g, ""));
      if (amount[1] === ">") q.min = n;
      else q.max = n;
    } else if (/^#./.test(word)) q.tags.push(word.slice(1));
    else if (pair?.[1] === "in") q.places.push(pair[2]);
    else if (pair?.[1] === "tag") q.tags.push(pair[2]);
    else if (pair?.[1] === "is" && IS.includes(pair[2])) q.is.push(pair[2]);
    else if (pair?.[1] === "no" && NO.includes(pair[2])) q.no.push(pair[2]);
    else q.words.push(word);
  }
  return q;
}

/** Whether two words are one slip apart: a letter added, dropped, changed or swapped. */
export function oneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

type Indexed = { item: Item; name: string; rest: string; place: string; terms: Set<string> };

function index(item: Item, places: Map<string, Place>): Indexed {
  const name = plain(item.name);
  const place = plain(placeName(places, item.placeId));
  const rest = plain([
    item.brand, item.model, item.serial, item.category, item.tags.join(" "), item.about, item.notes, item.lentTo,
    item.boughtFrom, conditionLabel(item.condition), item.status === "have" ? "" : statusLabel(item.status),
  ].join(" "));
  return { item, name, rest, place, terms: new Set(`${name} ${rest} ${place}`.split(/[^\p{L}\p{N}]+/u).filter(Boolean)) };
}

/** How well one word matches, or 0 for not at all. */
function score(word: string, x: Indexed, loose: boolean): number {
  const at = x.name.indexOf(word);
  if (at === 0) return 10;
  if (at > 0) return /[^\p{L}\p{N}]/u.test(x.name[at - 1]) ? 8 : 5;
  if (x.rest.includes(word)) return 3;
  if (x.place.includes(word)) return 2;
  if (loose && word.length > 3) for (const t of x.terms) if (oneSlip(word, t)) return 1;
  return 0;
}

export type Filters = { category?: string; placeId?: string; status?: string; tag?: string };
export type Sort = "new" | "old" | "name" | "high" | "low" | "best";

export function find(all: Item[], places: Map<string, Place>, text: string, filters: Filters, sort: Sort, today: string): Item[] {
  const q = readQuery(text);
  const inside = filters.placeId && filters.placeId !== "none" ? placeAndInside([...places.values()].filter((p) => !p.deletedAt), filters.placeId) : null;

  const pool = all.filter((i) => {
    if (filters.status ? i.status !== filters.status : !owned(i) && !q.is.includes(i.status)) return false;
    if (filters.category && (filters.category === "none" ? i.category !== "" : i.category !== filters.category)) return false;
    if (filters.placeId === "none" && placeName(places, i.placeId)) return false;
    if (inside && !inside.has(i.placeId)) return false;
    if (filters.tag && !i.tags.includes(filters.tag)) return false;
    if (q.min !== null && !((worth(i) ?? -1) > q.min)) return false;
    if (q.max !== null && !((worth(i) ?? Infinity) < q.max)) return false;
    if (!q.tags.every((t) => i.tags.some((mine) => plain(mine).startsWith(t)))) return false;
    if (q.places.length && !q.places.every((p) => plain(placeName(places, i.placeId)).includes(p))) return false;
    if (!q.is.every((s) => (s === "fav" ? i.fav : s === "overdue" ? i.status === "lent" && !!i.dueBack && i.dueBack < today : i.status === s))) return false;
    return q.no.every((n) =>
      n === "price" ? !latest(i) : n === "photo" ? !i.photos.length : n === "place" ? !placeName(places, i.placeId)
        : n === "category" ? !i.category : !i.serial);
  });

  const match = (loose: boolean) => pool.map((i) => index(i, places)).flatMap((x) => {
    let total = 0;
    for (const w of q.words) {
      const s = score(w, x, loose);
      if (!s) return [];
      total += s;
    }
    return [{ item: x.item, total }];
  });
  let hits = q.words.length ? match(false) : pool.map((item) => ({ item, total: 0 }));
  // Nothing spelled that way: allow for a typo
  if (!hits.length && q.words.length) hits = match(true);

  const value = (i: Item) => worth(i);
  const by: Record<Sort, (a: Item, b: Item) => number> = {
    new: (a, b) => b.createdAt - a.createdAt,
    old: (a, b) => a.createdAt - b.createdAt,
    name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }),
    high: (a, b) => (value(b) ?? -1) - (value(a) ?? -1),
    low: (a, b) => (value(a) ?? Infinity) - (value(b) ?? Infinity),
    best: () => 0,
  };
  return hits
    .sort((a, b) => (sort === "best" ? b.total - a.total || by.new(a.item, b.item) : by[sort](a.item, b.item) || by.new(a.item, b.item)))
    .map((h) => h.item);
}
