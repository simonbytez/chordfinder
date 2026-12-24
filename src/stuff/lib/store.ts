"use client";

// Everything Magpie knows, in memory, saved to IndexedDB on every change.
// Pages read it with useStuff(); changes go through the functions below.
//
// The AI and its keys belong to the whole site (see src/ai/settings.ts). Magpie
// keeps a copy with its own settings, matched up both ways, so that they travel
// to the person's other devices through Google Drive.
import { clearAi, getAi, mergeAi, subscribeAi } from "@ai/settings";
import { useSyncExternalStore } from "react";
import * as idb from "./idb";
import { newId } from "./items";
import { mergeSettings, purge, purgeable, type StuffFile } from "./merge";
import type { Item, OwnSettings, Place, Settings } from "./types";

export type Stuff = {
  ready: boolean;
  /** Set when the browser won't save, say in a private window. */
  problem: string;
  items: Map<string, Item>;
  places: Map<string, Place>;
  settings: Settings;
  /** Items outside the trash, newest first. */
  list: Item[];
  /** Places in use, by name. */
  placeList: Place[];
};

const EMPTY: Stuff = { ready: false, problem: "", items: new Map(), places: new Map(), settings: {}, list: [], placeList: [] };
let state: Stuff = EMPTY;
const listeners = new Set<() => void>();
const onLocalChange = new Set<() => void>();
let channel: BroadcastChannel | null = null;
/** Goes up on each change made on this device, so a sync knows if one landed while it ran. */
let edits = 0;

export const getStuff = () => state;
export const editCount = () => edits;

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function useStuff(): Stuff {
  return useSyncExternalStore(subscribe, getStuff, () => EMPTY);
}

/** Runs after a change made here (not one that came from Drive). */
export function whenChanged(fn: () => void) {
  onLocalChange.add(fn);
  return () => { onLocalChange.delete(fn); };
}

function set(next: Partial<Stuff>) {
  state = { ...state, ...next };
  if (next.items) state.list = [...state.items.values()].filter((i) => !i.deletedAt).sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? -1 : 1));
  if (next.places) {
    state.placeList = [...state.places.values()].filter((p) => !p.deletedAt)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  }
  listeners.forEach((fn) => fn());
}

const DEFAULTS: OwnSettings = { syncKeys: true, country: "US" };

export function setting<K extends keyof OwnSettings>(settings: Settings, key: K): OwnSettings[K] {
  return (settings[key]?.v ?? DEFAULTS[key]) as OwnSettings[K];
}

// ---------- Loading ----------

async function read(): Promise<Partial<Stuff>> {
  const [items, places, settings] = await Promise.all([
    idb.getAll("items"), idb.getAll("places"), idb.getMeta<Settings>("settings"),
  ]);
  return {
    items: new Map(items.map((i) => [i.id, i])),
    places: new Map(places.map((p) => [p.id, p])),
    settings: settings ?? {},
  };
}

function newest<T extends { updatedAt: number }>(mine: Map<string, T>, saved: Map<string, T>): Map<string, T> {
  const out = new Map(saved);
  for (const [id, m] of mine) if (m.updatedAt > (saved.get(id)?.updatedAt ?? -1)) out.set(id, m);
  return out;
}

let loading: Promise<void> | null = null;

export function load(): Promise<void> {
  loading ??= (async () => {
    try {
      set({ ...(await read()), ready: true });
    } catch (err) {
      console.error("magpie: opening the database", err);
      set({ ready: true, problem: "This browser isn’t letting Magpie save anything, so changes will be lost when you close the tab. Private windows often do this." });
    }
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("magpie");
      // Another tab changed something: read it back in, keeping anything newer that this tab is still saving
      channel.onmessage = (e) => {
        if (e.data === "cleared") return set({ items: new Map(), places: new Map(), settings: {} });
        read().then((saved) => set({
          items: newest(state.items, saved.items!), places: newest(state.places, saved.places!), settings: saved.settings,
        })).catch(() => {});
      };
    }
    // The AI may have been set up here before the site shared one, or changed elsewhere on the site since
    mergeAi(state.settings);
    await takeSiteAi();
    subscribeAi(() => void takeSiteAi());
    const old = purgeable(state.items.values(), Date.now());
    if (old.length) {
      await save({ items: old.map((i) => purge(i, Date.now())) });
    }
  })();
  return loading;
}

/** Copies in anything newer from the site's AI settings. It counts as a change made here, so Drive gets it too. */
async function takeSiteAi() {
  const { settings, changed } = mergeSettings(state.settings, getAi());
  if (changed) await save({ settings });
}

// ---------- Saving ----------

type Changes = { items?: Item[]; places?: Place[]; settings?: Settings };

/** Saves changes made on this device. `fromDrive` is for the sync, which mustn't set itself off again. */
export async function save(changes: Changes, fromDrive = false): Promise<void> {
  const next: Partial<Stuff> = {};
  if (changes.items?.length) {
    next.items = new Map(state.items);
    for (const i of changes.items) next.items.set(i.id, i);
  }
  if (changes.places?.length) {
    next.places = new Map(state.places);
    for (const p of changes.places) next.places.set(p.id, p);
  }
  if (changes.settings) next.settings = changes.settings;
  if (!Object.keys(next).length) return;
  // Something emptied from the trash, here or on another device, takes its photos with it
  const photos = (changes.items ?? []).flatMap((i) => (i.purged ? (state.items.get(i.id)?.photos ?? []) : []));
  if (!fromDrive) edits++;
  set(next);
  if (changes.settings) mergeAi(changes.settings);
  try {
    const meta = [
      ...(changes.settings ? [{ id: "settings", value: changes.settings }] : []),
      ...(fromDrive ? [] : [{ id: "dirty", value: true }]),
    ];
    await idb.write({ items: changes.items ?? [], places: changes.places ?? [], meta }, photos.length ? { photos } : {});
    channel?.postMessage("changed");
  } catch (err) {
    console.error("magpie: saving", err);
    const full = err instanceof DOMException && err.name === "QuotaExceededError";
    set({ problem: full ? "This device is out of room, so the last change wasn’t saved here." : "This browser didn’t save the last change." });
  }
  if (!fromDrive) onLocalChange.forEach((fn) => fn());
}

/** A stamp later than the record's last one, even if this device's clock runs behind. */
const stamp = (last = 0) => Math.max(Date.now(), last + 1);

export function addItems(items: Item[]) {
  // The browser may clear a site's storage when space runs low, unless it's asked not to
  navigator.storage?.persist?.().catch(() => {});
  return save({ items: items.map((i) => ({ ...i, updatedAt: stamp() })) });
}

export function editItems(ids: Iterable<string>, change: (item: Item) => Partial<Item>) {
  const items = [...ids].flatMap((id) => {
    const item = state.items.get(id);
    return item ? [{ ...item, ...change(item), updatedAt: stamp(item.updatedAt) }] : [];
  });
  return save({ items });
}

export const editItem = (id: string, change: Partial<Item>) => editItems([id], () => change);
export const trashItems = (ids: Iterable<string>) => editItems(ids, () => ({ deletedAt: Date.now() }));
export const restoreItems = (ids: Iterable<string>) => editItems(ids, () => ({ deletedAt: undefined }));

/** Empties items out of the trash for good, photos and all. */
export function purgeItems(ids: string[]) {
  return save({ items: ids.flatMap((id) => state.items.get(id) ?? []).map((i) => purge(i, Date.now())) });
}

export function savePlace(place: Partial<Place> & { name: string }): string {
  const old = place.id ? state.places.get(place.id) : undefined;
  const now = stamp(old?.updatedAt);
  const next: Place = { id: newId(), parentId: "", note: "", createdAt: now, ...old, ...place, updatedAt: now };
  void save({ places: [next] });
  return next.id;
}

/** Removes a place. What was in it moves up to the place around it. */
export function removePlace(id: string) {
  const place = state.places.get(id);
  if (!place) return;
  const up = place.parentId;
  const inside = state.placeList.filter((p) => p.parentId === id).map((p) => ({ ...p, parentId: up, updatedAt: stamp(p.updatedAt) }));
  const items = [...state.items.values()].filter((i) => i.placeId === id).map((i) => ({ ...i, placeId: up, updatedAt: stamp(i.updatedAt) }));
  void save({ places: [{ ...place, deletedAt: Date.now(), updatedAt: stamp(place.updatedAt) }, ...inside], items });
}

/** Finds a place by name, or makes it. "Garage > Shelf 2" makes the shelf inside the garage. */
export function placeNamed(path: string): string {
  let parent = "";
  const names = path.split(/\s*[>›/]\s*/).map((s) => s.trim()).filter(Boolean);
  names.forEach((name, depth) => {
    const same = state.placeList.filter((p) => p.name.toLowerCase() === name.toLowerCase());
    // A lone name can match a place at any depth; the rest have to be inside the one before
    const match = depth === 0 ? (same.find((p) => !p.parentId) ?? same[0]) : same.find((p) => p.parentId === parent);
    parent = match?.id ?? savePlace({ name, parentId: parent });
  });
  return parent;
}

export function changeSettings(values: Partial<OwnSettings>) {
  const settings = { ...state.settings } as Record<string, { v: unknown; at: number }>;
  for (const [k, v] of Object.entries(values)) settings[k] = { v, at: stamp(settings[k]?.at) };
  return save({ settings: settings as Settings });
}

/** Merges a backup file in. The newer copy of each thing wins, and things deleted since come back. */
export async function takeIn(file: StuffFile): Promise<number> {
  const pick = <T extends { id: string; updatedAt: number; deletedAt?: number }>(mine: Map<string, T>, theirs: T[]) =>
    theirs.filter((t) => !t.deletedAt).flatMap((t) => {
      const m = mine.get(t.id);
      if (m?.deletedAt) return [{ ...t, updatedAt: stamp(m.updatedAt) }];
      return !m || t.updatedAt > m.updatedAt ? [t] : [];
    });
  const items = pick(state.items, file.items);
  await save({ items, places: pick(state.places, file.places) });
  return items.length;
}

/** Forgets everything on this device, the site's AI keys included. What's in Google Drive stays there. */
export async function clearDevice() {
  await idb.wipe();
  set({ items: new Map(), places: new Map(), settings: {} });
  clearAi();
  channel?.postMessage("cleared");
}
