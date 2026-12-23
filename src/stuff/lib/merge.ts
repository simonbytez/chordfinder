// How two devices' copies become one. Every record carries when it last changed,
// and the newer one wins, so merging in any order ends in the same place. A
// device keeps its whole copy, so an upload that overwrites another device's
// heals the next time that device syncs.
import type { Item, Place, Settings } from "./types";

type Stamped = { id: string; updatedAt: number };

/** The newer of two copies. On a tie the pick has to be the same on both devices. */
function newer<T extends Stamped>(a: T, b: T): T {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

export type Merged<T> = {
  /** Records the local copy should take in. */
  incoming: T[];
  /** Whether the remote copy is missing anything the local one has. */
  remoteBehind: boolean;
};

export function mergeRecords<T extends Stamped>(local: Map<string, T>, remote: T[]): Merged<T> {
  const incoming: T[] = [];
  let remoteBehind = false;
  const seen = new Set<string>();
  for (const r of remote) {
    seen.add(r.id);
    const l = local.get(r.id);
    if (!l) incoming.push(r);
    else if (l.updatedAt !== r.updatedAt || JSON.stringify(l) !== JSON.stringify(r)) {
      if (newer(l, r) === r) incoming.push(r);
      else remoteBehind = true;
    }
  }
  if (!remoteBehind) for (const id of local.keys()) if (!seen.has(id)) { remoteBehind = true; break; }
  return { incoming, remoteBehind };
}

export function mergeSettings(local: Settings, remote: Settings): { settings: Settings; changed: boolean; remoteBehind: boolean } {
  const settings: Record<string, { v: unknown; at: number }> = { ...local } as never;
  let changed = false;
  let remoteBehind = false;
  const r = remote as Record<string, { v: unknown; at: number } | undefined>;
  for (const [key, theirs] of Object.entries(r)) {
    const mine = settings[key];
    if (!theirs) continue;
    if (!mine || theirs.at > mine.at) {
      settings[key] = theirs;
      changed = true;
    } else if (theirs.at < mine.at) remoteBehind = true;
  }
  for (const key of Object.keys(local)) if (!r[key]) remoteBehind = true;
  return { settings: settings as Settings, changed, remoteBehind };
}

/** The settings as they go to Drive. With key syncing off, the keys stay behind. */
export function settingsToShare(settings: Settings): Settings {
  if (settings.syncKeys?.v !== false) return settings;
  return Object.fromEntries(Object.entries(settings).filter(([k]) => !k.startsWith("key."))) as Settings;
}

export const TRASH_DAYS = 30;

/** Items that have sat in the trash long enough, cut down to a bare "this is gone". */
export function purgeable(items: Iterable<Item>, now: number): Item[] {
  return [...items].filter((i) => i.deletedAt && !i.purged && now - i.deletedAt > TRASH_DAYS * 86_400_000);
}

/** Keeps only what other devices need to drop the item too. */
export function purge(item: Item, now: number): Item {
  return {
    ...item, name: "", brand: "", model: "", serial: "", about: "", notes: "", tags: [], photos: [], values: [],
    paid: null, boughtFrom: "", lentTo: "", purged: true, deletedAt: item.deletedAt ?? now, updatedAt: Math.max(now, item.updatedAt + 1),
  };
}

export type StuffFile = { app: "magpie"; version: 1; items: Item[]; places: Place[] };

/** Checks that a file is one of ours before any of it is merged in. */
export function readStuffFile(data: unknown): StuffFile {
  const d = data as Partial<StuffFile> | null;
  if (!d || d.app !== "magpie" || !Array.isArray(d.items) || !Array.isArray(d.places)) throw new Error("That isn’t a Magpie file.");
  if ((d.version ?? 1) > 1) throw new Error("That file is from a newer Magpie. Reload the page and try again.");
  const ok = (r: Stamped) => r && typeof r.id === "string" && r.id !== "" && Number.isFinite(r.updatedAt);
  return { app: "magpie", version: 1, items: d.items.filter(ok), places: d.places.filter(ok) };
}
