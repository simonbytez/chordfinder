"use client";

// The chosen AI and everything a request to it needs, read from the settings.
import { provider } from "./ai/providers";
import { categoriesIn, type Context } from "./ai/tasks";
import { isoDay } from "./dates";
import { getStuff, setting, useStuff, type Stuff } from "./store";
import { openAiSetup } from "./ui-state";

export function chosenAi({ settings }: Pick<Stuff, "settings">) {
  const p = provider(setting(settings, "ai"));
  const model = setting(settings, `model.${p.id}`) || p.models[0].id;
  return {
    provider: p, model, key: setting(settings, `key.${p.id}`),
    /** "Claude Opus 5.6", or the bare id for one that isn't on the short list. */
    label: p.models.find((m) => m.id === model)?.name ?? model,
  };
}

export function useAi() {
  const ai = chosenAi(useStuff());
  return { ...ai, ready: !!ai.key };
}

/** The request context, or null after opening the AI set-up when there's no key yet. */
export function aiContext(why: string, signal?: AbortSignal): Context | null {
  const stuff = getStuff();
  const { provider: p, model, key } = chosenAi(stuff);
  if (!key) {
    openAiSetup(why);
    return null;
  }
  return {
    engine: { provider: p.id, model, key }, country: setting(stuff.settings, "country"),
    categories: categoriesIn(stuff.list), today: isoDay(Date.now()), signal,
  };
}
