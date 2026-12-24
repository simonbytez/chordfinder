// One question to one AI on the person's own key. Called from the browser, it
// goes straight to the AI's maker and nowhere else; Reel and LumenPulse also
// call it on the server. Each provider's request is built here, and the replies
// come back in one shape.
import type { ProviderId } from "./providers";

/** A JPEG as base64, with its size in pixels. */
export type AiImage = { data: string; w: number; h: number };
export type Source = { title: string; url: string };

export type Schema = Record<string, unknown>;

export type Ask = {
  system: string;
  /** Turns so far, oldest first, ending with the question. */
  turns: { role: "user" | "assistant"; text: string }[];
  /** Go with the last turn. */
  images?: AiImage[];
  /** The reply has to be JSON in this shape. Not with web search, which can't be held to one. */
  schema?: Schema;
  /** Lets it search the web, from this country. */
  searchFrom?: string;
  effort: "low" | "medium";
  signal?: AbortSignal;
};

export type Reply = { text: string; sources: Source[] };
export type Engine = { provider: ProviderId; model: string; key: string };

export type AiErrorKind = "key" | "credit" | "busy" | "offline" | "model" | "refused" | "cut" | "failed";
export class AiError extends Error {
  constructor(readonly kind: AiErrorKind, message: string) {
    super(message);
  }
}

const OFFLINE = new AiError("offline", "Couldn’t reach the AI. Check your connection and try again.");
export const REFUSED = new AiError("refused", "The AI turned this one down. Try another photo or wording, or another model.");
export const CUT = new AiError("cut", "The reply got cut off. Try again with fewer things at once.");

export const aborted = (err: unknown) => err instanceof Error && (err.name === "AbortError" || err.name === "APIUserAbortError");

export async function run(engine: Engine, ask: Ask): Promise<Reply> {
  const how = { claude, openai, gemini }[engine.provider];
  const reply = await how(engine, ask);
  if (!reply.text.trim()) throw new AiError("failed", "The AI sent back an empty reply. Try again.");
  return reply;
}

const unique = (sources: Source[]) => [...new Map(sources.map((s) => [s.url, s])).values()];

// ---------- Claude ----------

async function claude({ model, key }: Engine, ask: Ask): Promise<Reply> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  // "Dangerous" is for a site shipping its own key; this one belongs to the person using it
  const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
  type Params = Parameters<typeof client.beta.messages.stream>[0];

  const messages: Params["messages"] = ask.turns.map((t, i) => ({
    role: t.role,
    content: i === ask.turns.length - 1 && ask.images?.length
      ? [
        ...ask.images.map((im) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: im.data } })),
        { type: "text" as const, text: t.text },
      ]
      : t.text,
  }));
  const params: Params = {
    model,
    max_tokens: 32000,
    // The system prompt holds the whole inventory when asking about it, so later questions reuse it
    system: [{ type: "text", text: ask.system, cache_control: { type: "ephemeral" } }],
    output_config: { effort: ask.effort, ...(ask.schema ? { format: { type: "json_schema" as const, schema: ask.schema } } : {}) },
    ...(ask.searchFrom ? {
      tools: [{
        type: "web_search_20260318" as const, name: "web_search" as const, max_uses: 5, allowed_callers: ["direct" as const],
        user_location: { type: "approximate" as const, country: ask.searchFrom },
      }],
    } : {}),
    // A request the model declines is retried on another one. Haiku doesn't have that.
    ...(model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const }),
    messages,
  };

  try {
    let message = await client.beta.messages.stream(params, { signal: ask.signal }).finalMessage();
    const sources: Source[] = [];
    const collect = () => {
      for (const block of message.content) {
        if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
          for (const r of block.content) sources.push({ title: r.title, url: r.url });
        }
      }
    };
    collect();
    // A long search can pause partway; sending it back as it is carries on
    for (let n = 0; message.stop_reason === "pause_turn" && n < 4; n++) {
      messages.push({ role: "assistant", content: message.content });
      message = await client.beta.messages.stream({ ...params, messages }, { signal: ask.signal }).finalMessage();
      collect();
    }
    if (message.stop_reason === "refusal") throw REFUSED;
    if (message.stop_reason === "max_tokens" || message.stop_reason === "pause_turn") throw CUT;
    if (message.stop_reason !== "end_turn") throw new AiError("failed", "The AI’s reply didn’t come out right. Try again.");
    // With a set format the last text block is the answer; otherwise it's all of them
    const texts = message.content.flatMap((b) => (b.type === "text" ? [b.text] : []));
    return { text: ask.schema ? (texts[texts.length - 1] ?? "") : texts.join(""), sources: unique(sources) };
  } catch (err) {
    if (err instanceof AiError || aborted(err)) throw err;
    if (err instanceof Anthropic.AuthenticationError) throw new AiError("key", "Anthropic didn’t accept that API key.");
    if (err instanceof Anthropic.PermissionDeniedError) throw new AiError("key", `That key isn’t allowed to use ${model}.`);
    if (err instanceof Anthropic.NotFoundError) throw new AiError("model", `Your Anthropic account can’t use ${model}. Pick another model.`);
    if (err instanceof Anthropic.RateLimitError) throw new AiError("busy", "Your Anthropic account has hit its limit for now. Wait a minute and try again.");
    if (err instanceof Anthropic.APIConnectionError) throw OFFLINE;
    if (err instanceof Anthropic.InternalServerError) throw new AiError("busy", "Claude is overloaded right now. Try again in a minute.");
    if (err instanceof Anthropic.APIError) {
      const said = (err.error as { error?: { message?: string } } | undefined)?.error?.message ?? err.message;
      if (/credit balance/i.test(said)) throw new AiError("credit", "Your Anthropic account is out of credit. Add some at platform.claude.com.");
      throw new AiError("failed", `Claude couldn’t take that: ${said}`);
    }
    throw err;
  }
}

// ---------- ChatGPT ----------

export type OpenAiReply = {
  status?: string;
  incomplete_details?: { reason?: string };
  error?: { message?: string; code?: string };
  output?: {
    type: string;
    content?: { type: string; text?: string; annotations?: { type: string; url?: string; title?: string }[] }[];
    action?: { sources?: { url?: string; title?: string }[] };
  }[];
};

export async function send(url: string, init: RequestInit): Promise<{ status: number; body: unknown }> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    if (aborted(err)) throw err;
    throw OFFLINE;
  }
  // The body can fail partway too, if the connection drops
  const body: unknown = await res.json().catch((err) => {
    if (aborted(err)) throw err;
    return null;
  });
  if (res.ok && body === null) throw OFFLINE;
  return { status: res.status, body };
}

async function openai({ model, key }: Engine, ask: Ask): Promise<Reply> {
  const input = [
    { role: "developer", content: ask.system },
    ...ask.turns.map((t, i) => ({
      role: t.role,
      content: i === ask.turns.length - 1 && ask.images?.length
        ? [
          ...ask.images.map((im) => ({ type: "input_image", image_url: `data:image/jpeg;base64,${im.data}`, detail: "original" })),
          { type: "input_text", text: t.text },
        ]
        : t.text,
    })),
  ];
  const { status, body } = await send("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: ask.signal,
    body: JSON.stringify({
      model, input, store: false, max_output_tokens: 32000, reasoning: { effort: ask.effort },
      ...(ask.schema ? { text: { format: { type: "json_schema", name: "reply", strict: true, schema: ask.schema } } } : {}),
      ...(ask.searchFrom ? {
        tools: [{ type: "web_search", user_location: { type: "approximate", country: ask.searchFrom } }],
        include: ["web_search_call.action.sources"],
      } : {}),
    }),
  });
  const reply = (body ?? {}) as OpenAiReply;
  if (status !== 200) throw openAiError(status, reply.error, model);
  if (reply.status === "failed") throw openAiError(500, reply.error, model);
  const parts = (reply.output ?? []).flatMap((o) => (o.type === "message" ? (o.content ?? []) : []));
  if (parts.some((p) => p.type === "refusal") || reply.incomplete_details?.reason === "content_filter") throw REFUSED;
  if (reply.status === "incomplete") throw CUT;
  const cited = parts.flatMap((p) => p.annotations ?? []).filter((a) => a.type === "url_citation");
  const found = (reply.output ?? []).flatMap((o) => o.action?.sources ?? []);
  const sources = [...cited, ...found].flatMap((s) => (s.url ? [{ url: s.url, title: s.title || hostOf(s.url) }] : []));
  return { text: parts.map((p) => p.text ?? "").join(""), sources: unique(sources) };
}

export function openAiError(status: number, error: OpenAiReply["error"], model: string): AiError {
  if (status === 401) return new AiError("key", "OpenAI didn’t accept that API key.");
  if (error?.code === "insufficient_quota") return new AiError("credit", "Your OpenAI account is out of credit. Add some at platform.openai.com.");
  if (status === 429) return new AiError("busy", "Your OpenAI account has hit its limit for now. Wait a minute and try again.");
  if (status === 404 || error?.code === "model_not_found") return new AiError("model", `Your OpenAI account can’t use ${model}. Pick another model.`);
  if (status >= 500) return new AiError("busy", "ChatGPT is having trouble right now. Try again in a minute.");
  return new AiError("failed", `ChatGPT couldn’t take that: ${error?.message ?? `error ${status}`}`);
}

// ---------- Gemini ----------

type GeminiReply = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  }[];
  promptFeedback?: { blockReason?: string };
};
type GeminiError = { error?: { message?: string; status?: string; details?: { reason?: string }[] } };

const GEMINI = "https://generativelanguage.googleapis.com/v1beta/models";

/** Exported for the request-shape test, which sends it to Google without a key. */
export function geminiRequest(ask: Ask) {
  return {
    systemInstruction: { parts: [{ text: ask.system }] },
    contents: ask.turns.map((t, i) => ({
      role: t.role === "assistant" ? "model" : "user",
      parts: [
        ...(i === ask.turns.length - 1 ? (ask.images ?? []).map((im) => ({ inlineData: { mimeType: "image/jpeg", data: im.data } })) : []),
        { text: t.text },
      ],
    })),
    generationConfig: {
      maxOutputTokens: 32000,
      thinkingConfig: { thinkingLevel: ask.effort.toUpperCase() },
      ...(ask.schema ? { responseMimeType: "application/json", responseJsonSchema: ask.schema } : {}),
    },
    ...(ask.searchFrom ? { tools: [{ googleSearch: {} }] } : {}),
  };
}

async function gemini({ model, key }: Engine, ask: Ask): Promise<Reply> {
  const { status, body } = await send(`${GEMINI}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    signal: ask.signal,
    body: JSON.stringify(geminiRequest(ask)),
  });
  if (status !== 200) throw geminiError(status, body, model);
  const reply = (body ?? {}) as GeminiReply;
  const first = reply.candidates?.[0];
  if (reply.promptFeedback?.blockReason) throw REFUSED;
  const why = first?.finishReason ?? "";
  if (why === "MAX_TOKENS") throw CUT;
  if (/SAFETY|PROHIBITED|BLOCKLIST|SPII|RECITATION/.test(why)) throw REFUSED;
  const text = (first?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("");
  const sources = (first?.groundingMetadata?.groundingChunks ?? [])
    .flatMap(({ web }) => (web?.uri ? [{ url: web.uri, title: web.title || hostOf(web.uri) }] : []));
  return { text, sources: unique(sources) };
}

function geminiError(status: number, body: unknown, model: string): AiError {
  // Some errors come wrapped in a list
  const { error } = ((Array.isArray(body) ? body[0] : body) ?? {}) as GeminiError;
  const badKey = error?.details?.some((d) => d.reason === "API_KEY_INVALID");
  if (badKey || status === 401 || status === 403) return new AiError("key", "Google didn’t accept that API key.");
  if (status === 429) return new AiError("busy", "Your Gemini key has hit its limit for now. Wait a minute and try again, or turn on billing in AI Studio.");
  if (status === 404) return new AiError("model", `Your key can’t use ${model}. Pick another model.`);
  if (status >= 500) return new AiError("busy", "Gemini is having trouble right now. Try again in a minute.");
  return new AiError("failed", `Gemini couldn’t take that: ${error?.message ?? `error ${status}`}`);
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// ---------- Checking a key ----------

/** The ids of every model a key can use. Throws an AiError if the key doesn't work. */
export async function listModels(id: ProviderId, key: string): Promise<{ id: string; name: string }[]> {
  if (id === "claude") {
    const { status, body } = await send("https://api.anthropic.com/v1/models?limit=1000", {
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    });
    if (status === 401 || status === 403) throw new AiError("key", "Anthropic didn’t accept that API key.");
    if (status !== 200) throw new AiError("busy", "Couldn’t check the key with Anthropic just now.");
    return (body as { data: { id: string; display_name: string }[] }).data.map((m) => ({ id: m.id, name: m.display_name }));
  }
  if (id === "openai") {
    const { status, body } = await send("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } });
    if (status !== 200) throw openAiError(status, (body as OpenAiReply | null)?.error, "");
    return (body as { data: { id: string }[] }).data.map((m) => ({ id: m.id, name: m.id }));
  }
  const { status, body } = await send(`${GEMINI}?pageSize=1000`, { headers: { "x-goog-api-key": key } });
  if (status !== 200) throw geminiError(status, body, "");
  return ((body as { models?: { name: string; displayName?: string; supportedGenerationMethods?: string[] }[] }).models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent") ?? true)
    .map((m) => ({ id: m.name.replace(/^models\//, ""), name: m.displayName ?? m.name }));
}
