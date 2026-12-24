// Asking an AI about a video that never leaves the browser. The model says which
// stretch it wants to see, how many frames a second, and how closely cropped;
// `clip` cuts those frames, and only they are sent. It's OpenAI's client-side
// video_read tool, which so far only GPT-6.3 Astra has (see watchesVideo).
import { aborted, AiError, CUT, openAiError, REFUSED, send, type Engine, type OpenAiReply, type Schema } from "./run";

export type FrameRequest = {
  start: number;
  end: number;
  fps: number;
  /** In the video's own pixels. */
  crop: { x: number; y: number; width: number; height: number } | null;
  size: { width: number; height: number } | null;
};

export type Watchable = {
  duration: number;
  width: number;
  height: number;
  fps: number;
  /** JPEGs as base64, in order, with the time of each in seconds. */
  frames: (want: FrameRequest, signal?: AbortSignal) => Promise<{ t: number; data: string }[]>;
};

export type WatchAsk = {
  system: string;
  text: string;
  schema: Schema;
  effort: "low" | "medium";
  /** The most frames to send over the whole conversation. Each one costs, and is sent again with every later step. */
  maxFrames: number;
  signal?: AbortSignal;
  /** Told about each stretch as the model looks at it. */
  onLook?: (start: number, end: number) => void;
};

const VIDEO = "clip";
const PER_READ = 100;
const MAX_STEPS = 40;

type Item = { type: string; call_id?: string; [field: string]: unknown };
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Checks a read the model asked for. A string is what to tell it instead of sending frames. */
export function frameRequest(call: Item, clip: Pick<Watchable, "duration" | "width" | "height">, left: number): FrameRequest | string {
  if (call.video_id !== VIDEO) return `The only video here is "${VIDEO}".`;
  const frames = (call.frames ?? null) as { fps?: unknown; crop?: Record<string, unknown> | null; size?: Record<string, unknown> | null } | null;
  if (!frames) return "This video has no sound. Ask for frames.";
  const start = Math.max(0, num(call.start_seconds) ?? 0);
  const end = Math.min(clip.duration, num(call.end_seconds) ?? clip.duration);
  const fps = num(frames.fps) ?? 1;
  if (!(end > start) || !(fps > 0)) return `Ask for a stretch between 0 and ${clip.duration.toFixed(2)} seconds.`;
  const count = Math.ceil((end - start) * fps);
  if (left <= 0) return "There are no more frames to look at. Answer from what you've seen.";
  if (count > Math.min(PER_READ, left)) return `That's ${count} frames. Ask for ${Math.min(PER_READ, left)} or fewer: a shorter stretch, or fewer a second.`;

  let crop: FrameRequest["crop"] = null;
  if (frames.crop) {
    const x = Math.max(0, num(frames.crop.x) ?? 0);
    const y = Math.max(0, num(frames.crop.y) ?? 0);
    const width = Math.min(clip.width - x, num(frames.crop.width) ?? clip.width);
    const height = Math.min(clip.height - y, num(frames.crop.height) ?? clip.height);
    if (!(width >= 1 && height >= 1)) return `That crop is outside the picture, which is ${clip.width} by ${clip.height}.`;
    crop = { x, y, width, height };
  }
  const w = num(frames.size?.width);
  const h = num(frames.size?.height);
  if (w && h && (w > 1024 || h > 1024)) return "Ask for frames no bigger than 1024 by 1024.";
  return { start, end, fps, crop, size: w && h && w >= 1 && h >= 1 ? { width: Math.round(w), height: Math.round(h) } : null };
}

export async function watch({ model, key }: Engine, clip: Watchable, ask: WatchAsk): Promise<string> {
  const input: Item[] = [
    { type: "message", role: "developer", content: ask.system },
    {
      type: "message", role: "user",
      content: [{ type: "input_text", text: ask.text }, { type: "input_video_reference", execution: "client", video_id: VIDEO }],
    },
  ];
  let left = ask.maxFrames;
  for (let step = 0; step < MAX_STEPS; step++) {
    const { status, body } = await send("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: ask.signal,
      body: JSON.stringify({
        model, input,
        tools: [{ type: "video_read", execution: "client" }],
        parallel_tool_calls: false,
        // Nothing is kept at OpenAI between steps, so each one carries the conversation so far
        store: false,
        include: ["reasoning.encrypted_content"],
        max_output_tokens: 32000,
        reasoning: { effort: ask.effort },
        text: { format: { type: "json_schema", name: "reply", strict: true, schema: ask.schema } },
      }),
    });
    const reply = (body ?? {}) as OpenAiReply;
    if (status !== 200) throw openAiError(status, reply.error, model);
    if (reply.status === "failed") throw openAiError(500, reply.error, model);
    const output = (reply.output ?? []) as unknown as Item[];
    const parts = (reply.output ?? []).flatMap((o) => (o.type === "message" ? (o.content ?? []) : []));
    if (parts.some((p) => p.type === "refusal") || reply.incomplete_details?.reason === "content_filter") throw REFUSED;
    if (reply.status !== "completed") throw CUT;

    const calls = output.filter((o) => o.type === "video_metadata_call" || o.type === "video_read_call");
    if (!calls.length) {
      const text = parts.map((p) => p.text ?? "").join("");
      if (!text.trim()) throw new AiError("failed", "The AI sent back an empty reply. Try again.");
      return text;
    }
    input.push(...output.map((o) => (o.type === "video_read_call" ? { ...o, execution: "client" } : o)));
    for (const call of calls) {
      if (call.type === "video_metadata_call") {
        input.push({
          type: "video_metadata_call_output", execution: "client", call_id: call.call_id,
          // Said to be silent even when it isn't: this is about what can be seen
          output: { duration_seconds: clip.duration, width: clip.width, height: clip.height, source_fps: clip.fps, has_audio: false },
        });
        continue;
      }
      const want = frameRequest(call, clip, left);
      let result: unknown = want;
      if (typeof want !== "string") {
        ask.onLook?.(want.start, want.end);
        try {
          const frames = await clip.frames(want, ask.signal);
          left -= frames.length;
          result = frames.length
            ? { frames: frames.map((f) => ({ timestamp_seconds: f.t, image_url: `data:image/jpeg;base64,${f.data}` })) }
            : "There are no frames in that stretch.";
        } catch (err) {
          if (aborted(err)) throw err;
          result = "Those frames couldn't be read. Try a different stretch.";
        }
      }
      input.push({ type: "video_read_call_output", execution: "client", call_id: call.call_id, status: "completed", output: result });
    }
  }
  throw new AiError("failed", "The AI kept looking at the video without answering. Try again.");
}
