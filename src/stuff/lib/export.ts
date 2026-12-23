// Getting your stuff out: a spreadsheet, or a backup that can be loaded back in.
import { conditionLabel, statusLabel } from "./categories";
import { isoDay } from "./dates";
import * as idb from "./idb";
import { fromBase64, toBase64 } from "./images";
import { latest, placeName } from "./items";
import { readStuffFile } from "./merge";
import { photoBlob } from "./photos";
import { getStuff, takeIn } from "./store";
import type { Item, Place } from "./types";

export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function cell(value: string | number | null): string {
  let s = value === null ? "" : String(value);
  // Spreadsheets run a cell that starts like a formula; an apostrophe makes it text
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(items: Item[], places: Map<string, Place>): string {
  const head = [
    "Name", "Quantity", "Category", "Place", "Brand", "Model", "Serial number", "Condition", "Status", "Worth each", "Low", "High",
    "Cost new", "Priced on", "Paid each", "Bought on", "Bought from", "Warranty until", "Lent to", "Sold for", "Tags", "Description", "Notes",
  ];
  const rows = items.map((i) => {
    const v = latest(i);
    return [
      i.name, i.qty, i.category, placeName(places, i.placeId), i.brand, i.model, i.serial, conditionLabel(i.condition), statusLabel(i.status),
      v?.mid ?? null, v?.low ?? null, v?.high ?? null, v?.replace ?? null, v ? isoDay(v.at) : null, i.paid, i.boughtOn, i.boughtFrom,
      i.warrantyUntil, i.lentTo, i.soldFor, i.tags.join(", "), i.about, i.notes,
    ].map(cell).join(",");
  });
  // The mark at the front tells Excel it's UTF-8
  return `\uFEFF${[head.join(","), ...rows].join("\r\n")}\r\n`;
}

/** Everything but the settings, so an API key never ends up in a file. */
export async function backup(progress: (done: number, of: number) => void): Promise<Blob> {
  const { items, places } = getStuff();
  const all = [...items.values()].filter((i) => !i.purged);
  const ids = [...new Set(all.flatMap((i) => i.photos))];
  const data = JSON.stringify({ app: "magpie", version: 1, items: all, places: [...places.values()] });
  // Written in pieces, since a big collection's photos won't fit in one string
  const parts: string[] = [data.slice(0, -1), ',"photos":{'];
  let first = true;
  for (const [n, id] of ids.entries()) {
    progress(n, ids.length);
    const blob = await photoBlob(id, "full");
    if (!blob) continue;
    parts.push(`${first ? "" : ","}${JSON.stringify(id)}:"${await toBase64(blob)}"`);
    first = false;
  }
  parts.push("}}");
  return new Blob(parts, { type: "application/json" });
}

export async function restore(file: File): Promise<number> {
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn’t a Magpie backup.");
  }
  const stuff = readStuffFile(data);
  const photos = (data as { photos?: Record<string, string> }).photos ?? {};
  const have = new Set(await idb.keys("photos"));
  const { openImage, shrink } = await import("./images");
  for (const [id, base64] of Object.entries(photos)) {
    if (have.has(id) || typeof base64 !== "string") continue;
    const full = await fromBase64(base64);
    const { thumb } = await shrink(await openImage(full));
    await idb.write({ photos: [{ id, full, thumb, at: Date.now(), saved: false }] });
  }
  return takeIn(stuff);
}
