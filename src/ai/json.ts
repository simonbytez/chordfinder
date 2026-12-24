import { AiError } from "./run";

/** The JSON object in a reply, whether it's all of it, in a code block, or has some talk around it. */
export function readJson(text: string): Record<string, unknown> {
  const read = (s: string): Record<string, unknown> | null => {
    try {
      const v: unknown = JSON.parse(s.trim());
      return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  };
  const whole = read(text);
  if (whole) return whole;
  for (const [, block] of [...text.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].reverse()) {
    const found = read(block);
    if (found) return found;
  }
  // The first opening brace that makes sense through to the last closing one
  const end = text.lastIndexOf("}") + 1;
  for (let start = text.indexOf("{"); start >= 0 && start < end; start = text.indexOf("{", start + 1)) {
    const found = read(text.slice(start, end));
    if (found) return found;
  }
  throw new AiError("failed", "The AI’s reply didn’t come out right. Try again.");
}
