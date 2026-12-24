// The AIs that boomcat's apps can run on, each on the person's own API key.
// Update the model lists here when new ones come out; every app reads them.
export type ProviderId = "openai" | "claude" | "gemini";

export type Model = { id: string; name: string; note?: string };

export type Provider = {
  id: ProviderId;
  name: string;
  company: string;
  keyHint: string;
  keyUrl: string;
  keySite: string;
  /** The ones worth picking from. The first is the default. */
  models: Model[];
};

export const PROVIDERS: Provider[] = [
  {
    id: "openai", name: "ChatGPT", company: "OpenAI",
    keyHint: "sk-…", keyUrl: "https://platform.openai.com/api-keys", keySite: "platform.openai.com",
    models: [
      { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", note: "strongest, can watch video, costs the most" },
      { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", note: "good for most things" },
      { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", note: "half the price" },
      { id: "gpt-6-luna", name: "GPT-6 Luna", note: "cheapest" },
    ],
  },
  {
    id: "claude", name: "Claude", company: "Anthropic",
    keyHint: "sk-ant-…", keyUrl: "https://platform.claude.com/settings/keys", keySite: "platform.claude.com",
    models: [
      { id: "claude-opus-5-6", name: "Claude Opus 5.6", note: "recommended" },
      { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", note: "half the price" },
      { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", note: "cheapest" },
      { id: "claude-fable-5-2", name: "Claude Fable 5.2", note: "strongest, costs the most" },
    ],
  },
  {
    id: "gemini", name: "Gemini", company: "Google",
    keyHint: "AIza…", keyUrl: "https://aistudio.google.com/apikey", keySite: "aistudio.google.com",
    models: [
      { id: "gemini-4-neon", name: "Gemini 4 Neon", note: "recommended" },
      { id: "gemini-4-carbon", name: "Gemini 4 Carbon", note: "strongest" },
      { id: "gemini-helium", name: "Gemini Helium", note: "cheaper and quicker" },
    ],
  },
];

export const provider = (id: ProviderId): Provider => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

/** What's wrong with a key pasted in for an AI, or "". */
export function keyProblem(id: ProviderId, key: string): string {
  if (!key) return `Paste your ${provider(id).company} API key first.`;
  if (!/^[\x21-\x7e]+$/.test(key)) return "An API key is letters, numbers and dashes, with no spaces.";
  const looks = key.startsWith("sk-ant-") ? "claude" : key.startsWith("sk-") ? "openai" : key.startsWith("AIza") ? "gemini" : id;
  if (looks !== id) return `That looks like ${provider(looks).company === "Google" ? "a Google" : `an ${provider(looks).company}`} key. Choose ${provider(looks).name} above to use it.`;
  return "";
}

/**
 * Whether a model from a provider's own list can do what the apps ask: see
 * photos, answer in a set format and search the web. Older ones take their
 * settings differently, so only the generations this was written for count.
 */
export function usable(id: ProviderId, model: string): boolean {
  if (id === "claude") {
    const m = /^claude-(?:opus|sonnet|haiku|fable|mythos)-(\d+)(?:-(\d))?$/.exec(model);
    return !!m && Number(m[1]) >= 5;
  }
  if (id === "openai") {
    const m = /^gpt-(\d+)(?:\.\d+)?(?:-(?:astra|sol|terra|luna|mini|nano|pro))?$/.exec(model);
    return !!m && Number(m[1]) >= 6;
  }
  const m = /^gemini-(?:(\d+)(?:\.\d+)?-)?[a-z-]+$/.exec(model);
  return !!m && (!m[1] || Number(m[1]) >= 3) && !/image|tts|audio|live|embed|robotics|computer|transl|latest|research|omni/.test(model);
}

/** Models that can ask for stretches of a video and look at them frame by frame. */
export const watchesVideo = (id: ProviderId, model: string) => id === "openai" && model === "gpt-6.3-astra";
