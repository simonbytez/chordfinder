"use client";

// Photos live in IndexedDB. One that was taken on another device arrives from
// Google Drive the first time it's shown: the thumbnail for a list, the full
// picture when it's opened.
import { useEffect, useSyncExternalStore } from "react";
import * as idb from "./idb";
import { newId } from "./items";
import { shrink, type Box } from "./images";

type Size = "thumb" | "full";
type Loaded = { url: string | null; state: "loading" | "ready" | "missing" };

const cache = new Map<string, Loaded>();
const listeners = new Set<() => void>();
const LOADING: Loaded = { url: null, state: "loading" };

/** Set by the sync: fetches one size of a photo from Drive, or null if it isn't there. */
let fetcher: ((id: string, size: Size) => Promise<Blob | null>) | null = null;

export function setPhotoFetcher(fn: typeof fetcher) {
  fetcher = fn;
  // Photos that were missing may be in Drive
  if (fn) for (const [key, v] of cache) if (v.state === "missing") cache.delete(key);
  listeners.forEach((l) => l());
}

export async function keepPhoto(image: ImageBitmap, box?: Box | null): Promise<string> {
  const { full, thumb } = await shrink(image, box);
  const id = newId();
  await idb.write({ photos: [{ id, full, thumb, at: Date.now(), saved: false }] });
  return id;
}

/** The photo itself, from this device or else from Drive. */
export async function photoBlob(id: string, size: Size): Promise<Blob | null> {
  const record = await idb.get("photos", id);
  if (record?.[size]) return record[size];
  const blob = await fetcher?.(id, size);
  if (blob) {
    const now = (await idb.get("photos", id)) ?? { id, full: null, thumb: null, at: Date.now(), saved: true };
    await idb.write({ photos: [{ ...now, [size]: blob }] }).catch(() => {});
    return blob;
  }
  // The other size is better than nothing
  return record?.full ?? record?.thumb ?? null;
}

async function show(id: string, size: Size) {
  const key = `${size}:${id}`;
  if (cache.has(key)) return;
  cache.set(key, LOADING);
  const blob = await photoBlob(id, size).catch(() => null);
  cache.set(key, blob ? { url: URL.createObjectURL(blob), state: "ready" } : { url: null, state: "missing" });
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function usePhoto(id: string | undefined, size: Size = "thumb"): Loaded {
  const key = `${size}:${id}`;
  const got = useSyncExternalStore(subscribe, () => cache.get(key), () => undefined);
  useEffect(() => {
    if (id && !got) void show(id, size);
  }, [id, size, got]);
  return got ?? LOADING;
}
