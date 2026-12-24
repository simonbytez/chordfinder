"use client";

// Looking up prices online, for one thing or a pile of them. It carries on
// while you move around the app.
import { useSyncExternalStore } from "react";
import { AiError } from "@ai/run";
import { chosenAi, getAi } from "@ai/settings";
import { lookUpPrice } from "./ai/tasks";
import { forAi, openImage } from "./images";
import { photoBlob } from "./photos";
import { editItem, getStuff } from "./store";
import { toast } from "./ui-state";
import { aiContext } from "./use-ai";

type Pricing = { total: number; done: number; /** Being looked up, or waiting to be. */ ids: Set<string> };
const IDLE: Pricing = { total: 0, done: 0, ids: new Set() };
let state = IDLE;
const listeners = new Set<() => void>();
let queue: string[] = [];
let stopper: AbortController | null = null;

function set(next: Partial<Pricing>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function usePricing(): Pricing {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => IDLE);
}

export function stopPricing() {
  queue = [];
  stopper?.abort();
}

async function lookUp(id: string, signal: AbortSignal) {
  const item = getStuff().items.get(id);
  const ctx = aiContext("Looking up prices", signal);
  if (!item || item.deletedAt || !ctx) return;
  const { label } = chosenAi(getAi());
  const blob = item.photos[0] ? await photoBlob(item.photos[0], "full").catch(() => null) : null;
  const image = blob ? await forAi(await openImage(blob)).catch(() => null) : null;
  const found = await lookUpPrice(ctx, item, image, Date.now());
  // Read again: the item may have been edited while the AI was looking
  const now = getStuff().items.get(id);
  if (now && !now.deletedAt) await editItem(id, { values: [...now.values, { ...found, at: Date.now(), ai: label }] });
}

export async function checkPrices(ids: string[]) {
  const fresh = ids.filter((id) => !state.ids.has(id));
  if (!fresh.length || !aiContext("Looking up prices online")) return;
  queue.push(...fresh);
  set({ total: state.total + fresh.length, ids: new Set([...state.ids, ...fresh]) });
  if (stopper) return;

  const mine = (stopper = new AbortController());
  const failures: string[] = [];
  let worked = 0;
  const worker = async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      try {
        await lookUp(id, mine.signal);
        worked++;
      } catch (err) {
        if (mine.signal.aborted) break;
        const message = err instanceof Error ? err.message : "Something went wrong.";
        failures.push(message);
        if (!(err instanceof AiError)) console.error("magpie: pricing", err);
        // The rest would fail the same way
        if (err instanceof AiError && ["key", "credit", "offline", "model", "busy"].includes(err.kind)) queue = [];
      }
      const ids = new Set(state.ids);
      ids.delete(id);
      set({ done: state.done + 1, ids });
    }
  };
  await Promise.all([worker(), worker()]);
  stopper = null;
  const many = state.total > 1;
  set(IDLE);
  if (failures.length) toast(worked ? `Priced ${worked}, but ${failures.length} didn’t work. ${failures[0]}` : failures[0], { bad: true });
  else if (many && worked) toast(`Priced ${worked} things`);
}
