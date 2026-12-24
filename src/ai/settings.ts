// The AI a person has connected to boomcat: which one, which model, and their
// key. It's set at /ai (or from inside any app) and every app reads it from
// here, so it's only ever connected once. It lives in this browser's
// localStorage. Magpie also copies it to the person's own Google Drive when
// they've connected that, which is why each value carries when it changed.
//
// An app that wants AI calls useSiteAi() to show what's connected, siteEngine()
// for what run() needs, and puts <AiForm /> in front of anyone who isn't set up.
import { useSyncExternalStore } from "react";
import { provider, PROVIDERS, type ProviderId } from "./providers";
import type { Engine } from "./run";

export type AiValues = { ai: ProviderId } & Record<`model.${ProviderId}` | `key.${ProviderId}`, string>;
export type AiSettings = { [K in keyof AiValues]?: { v: AiValues[K]; at: number } };

export const AI_FIELDS = ["ai", ...PROVIDERS.flatMap((p) => [`model.${p.id}`, `key.${p.id}`] as const)] as (keyof AiValues)[];

const STORE = "boomcat:ai";
const NONE: AiSettings = {};
const listeners = new Set<() => void>();

// What's stored, parsed once per change so React sees the same object until then
let raw = "";
let parsed: AiSettings = NONE;
/** Set when the browser won't store anything, say in a private window; the choice then lasts as long as the page. */
let blocked = false;

/** Keeps only what belongs here, whatever was in storage or came from another device. */
export function pickAi(from: object | null | undefined): AiSettings {
  const all = (from ?? {}) as Record<string, { v?: unknown; at?: unknown } | undefined>;
  const out: Record<string, { v: string; at: number }> = {};
  for (const field of AI_FIELDS) {
    const { v, at } = all[field] ?? {};
    if (typeof v !== "string" || typeof at !== "number") continue;
    if (field === "ai" && !PROVIDERS.some((p) => p.id === v)) continue;
    out[field] = { v, at };
  }
  return out as AiSettings;
}

function parse(text: string): AiSettings {
  try {
    return text ? pickAi(JSON.parse(text) as object) : NONE;
  } catch {
    return NONE;
  }
}

function write(next: AiSettings) {
  raw = Object.keys(next).length ? JSON.stringify(next) : "";
  parsed = next;
  try {
    if (raw) localStorage.setItem(STORE, raw);
    else localStorage.removeItem(STORE);
  } catch {
    blocked = true;
  }
}

let movedIn = false;

/** Tabletop Tutor kept its own keys before the site had one place for them. */
function moveTutorIn() {
  movedIn = true;
  const names = { ai: "tabletop-tutor:ai", "key.claude": "tabletop-tutor:key:claude", "key.openai": "tabletop-tutor:key:openai" };
  const old: Record<string, { v: string; at: number }> = {};
  for (const [field, name] of Object.entries(names)) {
    const v = localStorage.getItem(name);
    // "jared" there is still the tutor's own setting, for running on the site's key
    if (v && v !== "jared") old[field] = { v, at: 1 };
  }
  if (!Object.keys(old).length) return;
  write({ ...pickAi(old), ...parse(localStorage.getItem(STORE) ?? "") });
  for (const field of Object.keys(old)) if (!blocked) localStorage.removeItem(names[field as keyof typeof names]);
}

export function getAi(): AiSettings {
  if (typeof window === "undefined") return NONE;
  if (blocked) return parsed;
  try {
    if (!movedIn) moveTutorIn();
    const now = localStorage.getItem(STORE) ?? "";
    if (now !== raw) {
      raw = now;
      parsed = parse(now);
    }
  } catch {
    blocked = true;
  }
  return parsed;
}

/** Runs when the connected AI changes, in this tab or another. */
export function subscribeAi(fn: () => void) {
  const elsewhere = (e: StorageEvent) => { if (e.key === STORE || e.key === null) fn(); };
  listeners.add(fn);
  window.addEventListener("storage", elsewhere);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", elsewhere);
  };
}

export function saveAi(values: Partial<AiValues>) {
  const next = { ...getAi() } as Record<string, { v: string; at: number }>;
  for (const [field, v] of Object.entries(values)) next[field] = { v, at: Math.max(Date.now(), (next[field]?.at ?? 0) + 1) };
  write(next as AiSettings);
  listeners.forEach((fn) => fn());
}

/** Takes in another copy, value by value, wherever it's newer. */
export function mergeAi(theirs: object) {
  const mine = getAi();
  const newer = Object.entries(pickAi(theirs)).filter(([field, t]) => t.at > (mine[field as keyof AiValues]?.at ?? -1));
  if (!newer.length) return;
  write({ ...mine, ...Object.fromEntries(newer) });
  listeners.forEach((fn) => fn());
}

/** Forgets the AI and its keys on this device. */
export function clearAi() {
  getAi();
  write(NONE);
  listeners.forEach((fn) => fn());
}

// ---------- Reading it ----------

export function chosenAi(settings: AiSettings) {
  const p = provider(settings.ai?.v ?? PROVIDERS.find((x) => settings[`key.${x.id}`]?.v)?.id ?? PROVIDERS[0].id);
  const model = settings[`model.${p.id}`]?.v || p.models[0].id;
  const key = settings[`key.${p.id}`]?.v ?? "";
  return {
    provider: p, model, key, ready: !!key,
    /** "GPT-6.3 Astra", or the bare id for a model that isn't on the short list. */
    label: p.models.find((m) => m.id === model)?.name ?? model,
  };
}

export type SiteAi = ReturnType<typeof chosenAi>;

export function useAiSettings(): AiSettings {
  return useSyncExternalStore(subscribeAi, getAi, () => NONE);
}

export const useSiteAi = (): SiteAi => chosenAi(useAiSettings());

/** What run() needs, or null when no key has been added. */
export function siteEngine(): Engine | null {
  const { provider: p, model, key } = chosenAi(getAi());
  return key ? { provider: p.id, model, key } : null;
}

/** The connected AI as request headers, for the few features that run on our server (see server.ts). */
export function aiHeaders(): Record<string, string> {
  const e = siteEngine();
  return e ? { "x-ai-provider": e.provider, "x-ai-model": e.model, "x-ai-key": e.key } : {};
}
