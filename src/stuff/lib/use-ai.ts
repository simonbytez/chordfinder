"use client";

// The AI connected to boomcat, and everything a request to it needs from Magpie.
import { siteEngine, useSiteAi } from "@ai/settings";
import { categoriesIn, type Context } from "./ai/tasks";
import { isoDay } from "./dates";
import { getStuff, setting } from "./store";
import { openAiSetup } from "./ui-state";

export const useAi = useSiteAi;

/** The request context, or null after opening the AI set-up when there's no key yet. */
export function aiContext(why: string, signal?: AbortSignal): Context | null {
  const { settings, list } = getStuff();
  const engine = siteEngine();
  if (!engine) {
    openAiSetup(why);
    return null;
  }
  return { engine, country: setting(settings, "country"), categories: categoriesIn(list), today: isoDay(Date.now()), signal };
}
