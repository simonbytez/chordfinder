// Magpie's database in the browser. This is the main copy: everything works
// from here, and Google Drive is kept in step with it.
import type { Item, PhotoRecord, Place } from "./types";

type Stores = { items: Item; places: Place; photos: PhotoRecord; meta: { id: string; value: unknown } };
export type StoreName = keyof Stores;

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("magpie", 1);
    req.onupgradeneeded = () => {
      for (const name of ["items", "places", "photos", "meta"]) req.result.createObjectStore(name, { keyPath: "id" });
    };
    req.onsuccess = () => {
      const db = req.result;
      // Another tab wants to upgrade or the browser dropped the connection: open afresh next time
      db.onversionchange = () => { db.close(); opening = null; };
      db.onclose = () => { opening = null; };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("The database is busy in another tab."));
  }).catch((err) => {
    opening = null;
    throw err;
  });
  return opening;
}

const result = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

export async function getAll<S extends StoreName>(store: S): Promise<Stores[S][]> {
  return result((await open()).transaction(store).objectStore(store).getAll());
}

export async function get<S extends StoreName>(store: S, id: string): Promise<Stores[S] | undefined> {
  return result((await open()).transaction(store).objectStore(store).get(id));
}

export async function keys(store: StoreName): Promise<string[]> {
  return (await result((await open()).transaction(store).objectStore(store).getAllKeys())) as string[];
}

export async function getMeta<T>(id: string): Promise<T | undefined> {
  return (await get("meta", id))?.value as T | undefined;
}

/** Writes everything in one go: all of it is saved, or none of it. */
export async function write(put: { [S in StoreName]?: Stores[S][] }, remove: { [S in StoreName]?: string[] } = {}): Promise<void> {
  const names = [...new Set([...Object.keys(put), ...Object.keys(remove)])] as StoreName[];
  if (!names.length) return;
  const tx = (await open()).transaction(names, "readwrite");
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("The browser didn’t save that."));
  });
  for (const name of names) {
    for (const row of put[name] ?? []) tx.objectStore(name).put(row);
    for (const id of remove[name] ?? []) tx.objectStore(name).delete(id);
  }
  // Without this, a save made just before the page closes can be thrown away
  tx.commit();
  return done;
}

export const setMeta = (id: string, value: unknown) => write({ meta: [{ id, value }] });

export async function wipe(): Promise<void> {
  const names: StoreName[] = ["items", "places", "photos", "meta"];
  const tx = (await open()).transaction(names, "readwrite");
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  for (const name of names) tx.objectStore(name).clear();
  tx.commit();
  return done;
}
