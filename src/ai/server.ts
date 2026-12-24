// Reading the visitor's connected AI out of a request, for features that run on
// our server. The key is used for that one request; never store or log it.
import { PROVIDERS, usable, type ProviderId } from "./providers";
import type { Engine } from "./run";

// What a key can look like: printable, no spaces, a sensible length
const KEY = /^[\x21-\x7e]{8,400}$/;

/** Checks an AI choice that came from a browser. Null if it's missing or malformed. */
export function readEngine(from: { provider?: unknown; model?: unknown; key?: unknown } | null | undefined): Engine | null {
  const id = PROVIDERS.find((p) => p.id === from?.provider)?.id as ProviderId | undefined;
  const key = typeof from?.key === "string" ? from.key.trim() : "";
  if (!id || !KEY.test(key)) return null;
  const model = typeof from?.model === "string" && usable(id, from.model) ? from.model : PROVIDERS.find((p) => p.id === id)!.models[0].id;
  return { provider: id, model, key };
}

/** `header` reads one of the request's headers. */
export const engineFrom = (header: (name: string) => string | string[] | null | undefined) =>
  readEngine({ provider: header("x-ai-provider"), model: header("x-ai-model"), key: header("x-ai-key") });
