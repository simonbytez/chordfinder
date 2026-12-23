// The sums behind the Stats page.
import { DAY, dayTime } from "./dates";
import { latest, owned, placePath, worth, type Basis } from "./items";
import type { Item, Place } from "./types";

export type Slice = { key: string; label: string; count: number; total: number };

export type Totals = {
  things: number;
  priced: number;
  total: number;
  low: number;
  high: number;
  /** For things with both a price paid and a price now. */
  paid: number;
  paidNow: number;
  paidCount: number;
};

const pieces = (items: Item[]) => items.reduce((n, i) => n + i.qty, 0);

export function totals(items: Item[], basis: Basis): Totals {
  const t: Totals = { things: pieces(items), priced: 0, total: 0, low: 0, high: 0, paid: 0, paidNow: 0, paidCount: 0 };
  for (const i of items) {
    const w = worth(i, basis);
    const v = latest(i);
    if (w === null || !v) continue;
    t.priced++;
    t.total += w;
    t.low += (basis === "replace" ? w / i.qty : v.low) * i.qty;
    t.high += (basis === "replace" ? w / i.qty : v.high) * i.qty;
    if (i.paid !== null) {
      t.paid += i.paid * i.qty;
      t.paidNow += v.mid * i.qty;
      t.paidCount++;
    }
  }
  return t;
}

function group(items: Item[], basis: Basis, of: (i: Item) => { key: string; label: string }): Slice[] {
  const slices = new Map<string, Slice>();
  for (const i of items) {
    const { key, label } = of(i);
    const s = slices.get(key) ?? { key, label, count: 0, total: 0 };
    s.count += i.qty;
    s.total += worth(i, basis) ?? 0;
    slices.set(key, s);
  }
  return [...slices.values()].sort((a, b) => b.total - a.total || b.count - a.count || a.label.localeCompare(b.label));
}

export const byCategory = (items: Item[], basis: Basis) =>
  group(items, basis, (i) => ({ key: i.category || "none", label: i.category || "No category" }));

/** By outermost place: a bin on a shelf in the garage counts as the garage. */
export const byPlace = (items: Item[], places: Map<string, Place>, basis: Basis) =>
  group(items, basis, (i) => {
    const top = placePath(places, i.placeId)[0];
    return { key: top?.id ?? "none", label: top?.name ?? "No place" };
  });

export type Point = { at: number; total: number };

/** What everything was worth over time: each thing at its latest price as of that day, while it was owned. */
export function history(all: Item[], basis: Basis, now: number): Point[] {
  const priced = all.filter((i) => !i.deletedAt && i.values.length);
  if (!priced.length) return [];
  const ends = (i: Item) => (owned(i) ? Infinity : (dayTime(i.soldOn) ?? i.updatedAt));
  const first = Math.min(...priced.map((i) => i.values[0].at));
  const span = now - first;
  const count = span < DAY ? 1 : Math.min(48, Math.max(2, Math.ceil(span / DAY) + 1));
  return Array.from({ length: count }, (_, n) => {
    const at = count === 1 ? now : first + (span * n) / (count - 1);
    let total = 0;
    for (const i of priced) {
      if (at >= ends(i)) continue;
      let v = null;
      for (const x of i.values) if (x.at <= at) v = x;
      if (v) total += (basis === "replace" ? (v.replace ?? v.mid) : v.mid) * i.qty;
    }
    return { at, total };
  });
}

export type Mover = { item: Item; change: number };

/** What's gained or lost the most against the price paid. */
export function movers(items: Item[]): { up: Mover[]; down: Mover[] } {
  const all = items.flatMap((item) => {
    const v = latest(item);
    return v && item.paid !== null ? [{ item, change: (v.mid - item.paid) * item.qty }] : [];
  }).sort((a, b) => b.change - a.change);
  return { up: all.filter((m) => m.change > 0).slice(0, 5), down: all.filter((m) => m.change < 0).reverse().slice(0, 5) };
}

export type LooseEnd = { id: string; label: string; items: Item[] };
export const STALE_DAYS = 270;

/** Things worth doing something about. */
export function looseEnds(items: Item[], places: Map<string, Place>, now: number, today: string): LooseEnd[] {
  const soon = now + 45 * DAY;
  const ends: LooseEnd[] = [
    { id: "overdue", label: "lent out and overdue", items: items.filter((i) => i.status === "lent" && i.dueBack && i.dueBack < today) },
    { id: "warranty", label: "warranty ending soon", items: items.filter((i) => {
      const t = dayTime(i.warrantyUntil);
      return t !== null && i.warrantyUntil >= today && t < soon;
    }) },
    { id: "price", label: "without a price", items: items.filter((i) => !latest(i)) },
    { id: "stale", label: "with an old price", items: items.filter((i) => {
      const v = latest(i);
      return v && now - v.at > STALE_DAYS * DAY;
    }) },
    { id: "photo", label: "without a photo", items: items.filter((i) => !i.photos.length) },
    { id: "place", label: "without a place", items: items.filter((i) => !placePath(places, i.placeId).length) },
  ];
  return ends.filter((e) => e.items.length);
}

export function sales(all: Item[]): { count: number; total: number } {
  const sold = all.filter((i) => !i.deletedAt && i.status === "sold" && i.soldFor !== null);
  return { count: sold.length, total: sold.reduce((n, i) => n + (i.soldFor ?? 0), 0) };
}

/** Round axis ticks from zero to just past the top. */
export function ticks(max: number, about = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const rough = max / about;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? power * 10;
  const out = [0];
  while (out[out.length - 1] < max) out.push(out.length * step);
  return out;
}
