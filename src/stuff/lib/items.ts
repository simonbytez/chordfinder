// Small questions about an item, shared by the pages, the stats and the exports.
import type { Draft, Item, Place, Valuation } from "./types";

export function newId(): string {
  // Not randomUUID: that's missing on plain-http pages, such as a phone on the dev server
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36);
}

export function blankItem(now: number): Item {
  return {
    id: newId(), name: "", category: "", brand: "", model: "", serial: "", about: "", notes: "",
    condition: "", qty: 1, placeId: "", tags: [], photos: [],
    paid: null, boughtOn: "", boughtFrom: "", warrantyUntil: "",
    values: [], status: "have", lentTo: "", lentOn: "", dueBack: "", soldFor: null, soldOn: "",
    fav: false, createdAt: now, updatedAt: now,
  };
}

export const latest = (item: Item): Valuation | null => item.values[item.values.length - 1] ?? null;

/** Whether it counts toward what someone owns. */
export const owned = (item: Item) => !item.deletedAt && item.status !== "sold" && item.status !== "gone";

export type Basis = "sell" | "replace";

/** What all of this item is worth, or null when it has no price. */
export function worth(item: Item, basis: Basis = "sell"): number | null {
  const v = latest(item);
  if (!v) return null;
  // With no replacement cost on record, the sale price is the closest thing known
  const each = basis === "replace" ? (v.replace ?? v.mid) : v.mid;
  return each * item.qty;
}

/** The path to a place, outermost first. Stops if places were made to contain each other. */
export function placePath(places: Map<string, Place>, id: string): Place[] {
  const path: Place[] = [];
  const seen = new Set<string>();
  for (let p = places.get(id); p && !p.deletedAt && !seen.has(p.id); p = places.get(p.parentId)) {
    seen.add(p.id);
    path.unshift(p);
  }
  return path;
}

export const placeName = (places: Map<string, Place>, id: string) =>
  placePath(places, id).map((p) => p.name).join(" › ");

/** A place and everything inside it. */
export function placeAndInside(places: Place[], id: string): Set<string> {
  const ids = new Set([id]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of places) {
      if (ids.has(p.parentId) && !ids.has(p.id)) {
        ids.add(p.id);
        grew = true;
      }
    }
  }
  return ids;
}

export function draftValuation(d: Draft, at: number, by: Valuation["by"], ai?: string): Valuation | null {
  if (!(d.mid > 0) && !(d.replace && d.replace > 0)) return null;
  return {
    at, low: d.low, mid: d.mid, high: d.high, replace: d.replace, by,
    ...(by === "you" ? {} : { ai, confidence: d.confidence, why: d.why }),
  };
}
