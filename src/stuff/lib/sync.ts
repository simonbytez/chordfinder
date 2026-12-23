"use client";

// Keeps this device and Google Drive in step. Drive holds stuff.json (items and
// places), settings.json (the AI choice and keys) and two JPEGs per photo. Each
// sync reads what changed there, merges it in (see merge.ts), and writes back
// if Drive is behind. Photos go after, a few at a time.
import { useSyncExternalStore } from "react";
import * as drive from "./drive";
import * as idb from "./idb";
import { mergeRecords, mergeSettings, readStuffFile, settingsToShare, type StuffFile } from "./merge";
import { setPhotoFetcher } from "./photos";
import { clearDevice, editCount, getStuff, save, whenChanged } from "./store";
import type { PhotoRecord, Settings } from "./types";

const { DriveError } = drive;
const STUFF = "stuff.json";
const SETTINGS = "settings.json";

export type SyncState = {
  /** checking: haven't heard from the server yet. unset: this server has no Google app. */
  phase: "checking" | "unset" | "off" | "on";
  busy: boolean;
  account: drive.Account | null;
  lastSync: number;
  problem: { message: string; kind: string } | null;
  /** Photos on this device that Drive doesn't have yet. */
  photosLeft: number;
  /** Connected to a different account than the stuff on this device came from. */
  otherAccount: { from: drive.Account; to: drive.Account } | null;
};

let state: SyncState = { phase: "checking", busy: false, account: null, lastSync: 0, problem: null, photosLeft: 0, otherAccount: null };
const listeners = new Set<() => void>();
const SERVER = state;

function set(next: Partial<SyncState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function useSync(): SyncState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => SERVER);
}

// ---------- The two data files ----------

const json = (data: unknown) => new Blob([JSON.stringify(data)], { type: "application/json" });

async function readJson(file: drive.DriveFile): Promise<unknown> {
  const blob = await drive.download(file.id);
  return blob ? JSON.parse(await blob.text()) : null;
}

/** Writes over the first copy, and clears up the extras two devices can make by both going first. */
async function put(files: drive.DriveFile[], name: string, data: unknown): Promise<string> {
  const body = json(data);
  const written = (files[0] && (await drive.update(files[0].id, body))) || (await drive.create(name, body));
  for (const extra of files.slice(1)) await drive.remove(extra.id);
  return written.md5Checksum ?? "";
}

const checksum = (files: drive.DriveFile[]) => files.map((f) => f.md5Checksum ?? f.id).join("+");

async function syncStuff(files: drive.DriveFile[]) {
  const seen = await idb.getMeta<string>("seen:stuff");
  const dirty = await idb.getMeta<boolean>("dirty");
  const sum = checksum(files);
  if (files.length === 1 && sum === seen && !dirty) return;

  // The folder was emptied from Google's side, photos included, so they all have to go up again
  if (!files.length && seen) await markPhotosUnsaved();

  const startedAt = editCount();
  // Fold several copies into one, then into this device's
  let remoteBehind = files.length !== 1;
  for (const file of files) {
    const raw = await readJson(file);
    if (!raw) { remoteBehind = true; continue; }
    const theirs = readStuffFile(raw);
    const { items, places } = getStuff();
    const i = mergeRecords(items, theirs.items);
    const p = mergeRecords(places, theirs.places);
    remoteBehind ||= i.remoteBehind || p.remoteBehind;
    await save({ items: i.incoming, places: p.incoming }, true);
  }
  let now = sum;
  if (remoteBehind) {
    const { items, places } = getStuff();
    const file: StuffFile = { app: "magpie", version: 1, items: [...items.values()], places: [...places.values()] };
    now = await put(files, STUFF, file);
  }
  await idb.setMeta("seen:stuff", now);
  // An edit made while that ran still has to go up
  if (editCount() === startedAt) await idb.setMeta("dirty", false);
}

async function syncSettings(files: drive.DriveFile[]) {
  const mine = () => settingsToShare(getStuff().settings);
  const seen = await idb.getMeta<string>("seen:settings");
  const signature = checksum(files) + JSON.stringify(mine());
  if (files.length === 1 && signature === seen) return;

  let remoteBehind = files.length !== 1;
  for (const file of files) {
    const theirs = ((await readJson(file)) ?? {}) as Settings;
    const merged = mergeSettings(getStuff().settings, theirs);
    if (merged.changed) await save({ settings: merged.settings }, true);
    // Turning key syncing off also takes the keys that are already there out
    const extra = Object.keys(theirs).some((k) => !(k in mine()));
    remoteBehind ||= extra || mergeSettings(mine(), theirs).remoteBehind;
  }
  const now = remoteBehind ? await put(files, SETTINGS, mine()) : checksum(files);
  await idb.setMeta("seen:settings", now + JSON.stringify(mine()));
}

// ---------- Photos ----------

/** Photo files in Drive by name, listed once and kept up as photos are added. */
let photoFiles: Map<string, string> | null = null;
let listedAt = 0;

async function filesByName(fresh = false): Promise<Map<string, string>> {
  if (!photoFiles || (fresh && Date.now() - listedAt > 15_000)) {
    const files = await drive.list(`name contains 'photo-' or name contains 'thumb-'`);
    photoFiles = new Map(files.map((f) => [f.name, f.id]));
    listedAt = Date.now();
  }
  return photoFiles;
}

const photoName = (id: string, size: "thumb" | "full") => `${size === "full" ? "photo" : "thumb"}-${id}.jpg`;

async function fetchPhoto(id: string, size: "thumb" | "full"): Promise<Blob | null> {
  const name = photoName(id, size);
  const file = (await filesByName()).get(name) ?? (await filesByName(true)).get(name);
  const blob = file ? await drive.download(file) : null;
  return blob && new Blob([blob], { type: "image/jpeg" });
}

async function markPhotosUnsaved() {
  photoFiles = null;
  for (const id of await idb.keys("photos")) {
    const p = await idb.get("photos", id);
    if (p?.saved) await idb.write({ photos: [{ ...p, saved: false }] });
  }
}

/** Photo ids still used by an item, trash included, since it can be restored. */
const wanted = () => new Set([...getStuff().items.values()].flatMap((i) => i.photos));

async function syncPhotos() {
  const inUse = wanted();
  const here = await idb.keys("photos");
  const waiting: string[] = [];
  for (const id of here) {
    if (!inUse.has(id)) continue;
    const p = await idb.get("photos", id);
    if (p && !p.saved && p.full && p.thumb) waiting.push(id);
  }
  set({ photosLeft: waiting.length });

  const upload = async (id: string) => {
    const p = await idb.get("photos", id);
    if (!p?.full || !p.thumb) return;
    const names = await filesByName();
    for (const size of ["thumb", "full"] as const) {
      const name = photoName(id, size);
      if (!names.has(name)) names.set(name, (await drive.create(name, p[size] as Blob)).id);
    }
    // Read again: the photo may have changed on this device meanwhile
    const now = await idb.get("photos", id);
    if (now) await idb.write({ photos: [{ ...now, saved: true } satisfies PhotoRecord] });
    set({ photosLeft: Math.max(0, state.photosLeft - 1) });
  };
  const queue = [...waiting];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let id = queue.shift(); id; id = queue.shift()) await upload(id);
  }));

  await tidyPhotos();
}

/**
 * Deletes photos from Drive that nothing uses, a week after this device first
 * noticed. Not sooner: another device's new photo can show up here before the
 * item it belongs to.
 */
async function tidyPhotos() {
  if (!photoFiles) return;
  const inUse = wanted();
  const before = (await idb.getMeta<Record<string, number>>("unused")) ?? {};
  const unused: Record<string, number> = {};
  for (const [name, fileId] of [...photoFiles]) {
    const id = /^(?:photo|thumb)-(.+)\.jpg$/.exec(name)?.[1];
    if (!id || inUse.has(id)) continue;
    const since = before[id] ?? Date.now();
    if (Date.now() - since > 7 * 86_400_000) {
      await drive.remove(fileId);
      photoFiles.delete(name);
    } else unused[id] = since;
  }
  await idb.setMeta("unused", unused);
}

// ---------- Running it ----------

let running: Promise<void> | null = null;
let again = false;
/** An edit is waiting for its sync, so it should go up even if the tab is hidden. */
let waitingEdit = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let failures = 0;

async function run() {
  let account = state.account;
  if (!account) {
    account = await drive.whoAmI();
    const before = await idb.getMeta<drive.Account>("account");
    const { items } = getStuff();
    if (before && before.id !== account.id && items.size) {
      // Someone else's stuff is on this device. Don't mix the two without asking.
      set({ otherAccount: { from: before, to: account } });
      return;
    }
    await idb.setMeta("account", account);
    set({ account });
  }
  const files = await drive.list(`name = '${STUFF}' or name = '${SETTINGS}'`);
  await syncSettings(files.filter((f) => f.name === SETTINGS));
  await syncStuff(files.filter((f) => f.name === STUFF));
  set({ lastSync: Date.now() });
  setPhotoFetcher(fetchPhoto);
  await syncPhotos();
}

/** Syncs now. One at a time, in one tab at a time. */
export function syncNow(): Promise<void> {
  if (state.phase !== "on" || state.otherAccount) return Promise.resolve();
  if (running) {
    again = true;
    return running;
  }
  clearTimeout(timer);
  waitingEdit = false;
  set({ busy: true });
  const locked = navigator.locks ? () => navigator.locks.request("magpie-sync", run) : run;
  running = locked()
    .then(() => {
      failures = 0;
      set({ problem: null });
    })
    .catch((err: unknown) => {
      failures++;
      const known = err instanceof DriveError;
      if (!known) console.error("magpie: syncing", err);
      const kind = known ? err.kind : "failed";
      set({ problem: { message: known || err instanceof Error ? (err as Error).message : "Syncing didn’t work.", kind } });
    })
    .finally(() => {
      running = null;
      set({ busy: false });
      if (again) {
        again = false;
        schedule(500);
      } else if (state.problem && state.problem.kind !== "reconnect" && state.problem.kind !== "full") {
        schedule(Math.min(5 * 60_000, 5000 * 2 ** failures));
      } else if (!state.problem) {
        schedule(2 * 60_000);
      }
    });
  return running;
}

function schedule(ms: number) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    // A hidden tab with nothing to send catches up when it's looked at again
    if (document.visibilityState === "visible" || waitingEdit) void syncNow();
  }, ms);
}

let started = false;

/** Finds out whether Google is connected, and starts syncing if so. */
export async function startSync() {
  if (started) return;
  started = true;
  whenChanged(() => {
    if (state.phase !== "on") return;
    waitingEdit = true;
    schedule(2500);
  });
  document.addEventListener("visibilitychange", () => {
    // Going away: send what's waiting now, since a phone may not run the timer
    if (document.visibilityState === "hidden" ? waitingEdit : Date.now() - state.lastSync > 15_000) void syncNow();
  });
  window.addEventListener("online", () => void syncNow());

  const ask = async () => {
    try {
      const res = await fetch("/api/stuff/google/status");
      const { configured, connected } = (await res.json()) as { configured: boolean; connected: boolean };
      set({ phase: !configured ? "unset" : connected ? "on" : "off" });
      if (connected) void syncNow();
    } catch {
      // Offline: carry on with what's here, and ask again later
      set({ problem: { message: "You’re offline.", kind: "offline" } });
      window.addEventListener("online", ask, { once: true });
    }
  };
  await ask();
}

export const connectUrl = (back: string) => `/api/stuff/google/start?back=${encodeURIComponent(back)}`;

/** Stops syncing on this device. Drive keeps its copy, and so do other devices. */
export async function disconnect(clear: boolean) {
  await fetch("/api/stuff/google/disconnect", { method: "POST" });
  clearTimeout(timer);
  await running?.catch(() => {});
  clearTimeout(timer);
  drive.forgetToken();
  setPhotoFetcher(null);
  photoFiles = null;
  if (clear) await clearDevice();
  set({ phase: "off", account: null, problem: null, photosLeft: 0, otherAccount: null, lastSync: 0 });
}

/** Settles which stuff to keep when the account changed: both together, or only the new account's. */
export async function settleAccounts(choice: "combine" | "replace") {
  const other = state.otherAccount;
  if (!other) return;
  if (choice === "replace") await clearDevice();
  else {
    // These photos went to the old account's Drive; the new one needs them too
    await markPhotosUnsaved();
  }
  await idb.write({ meta: [{ id: "account", value: other.to }] }, { meta: ["seen:stuff", "seen:settings"] });
  photoFiles = null;
  set({ otherAccount: null });
  await syncNow();
}
