// Sends each kind of Gemini request to Google with a bad key. Google checks a
// request's shape before its key, so "API key not valid" means the shape is
// right, and no key is needed to find out. npm run stuff:gemini-shape
import { geminiRequest, type Ask } from "../lib/ai/run";

const image = { data: "/9j/4AAQSkZJRg==", w: 10, h: 10 };
const schema = { type: "object", properties: { things: { type: "array", items: { type: "object", properties: { name: { type: "string" }, box: { type: "array", items: { type: "number" } } }, required: ["name", "box"], additionalProperties: false } } }, required: ["things"], additionalProperties: false };
const base = { system: "s", turns: [{ role: "user" as const, text: "hi" }] };
const cases: Record<string, Ask> = {
  photos: { ...base, images: [image], schema, effort: "medium" },
  search: { ...base, images: [image], searchFrom: "US", effort: "low" },
  chat: { ...base, turns: [...base.turns, { role: "assistant", text: "yes" }, { role: "user", text: "and?" }], schema, effort: "low" },
};
const results = await Promise.all(Object.entries(cases).map(async ([name, ask]) => {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": "bad" }, body: JSON.stringify(geminiRequest(ask)),
  });
  const { error } = (await res.json()) as { error?: { message?: string } };
  const ok = /API key not valid/.test(error?.message ?? "");
  console.log(`${ok ? "ok  " : "BAD "} ${name}: ${error?.message}`);
  return ok;
}));
process.exitCode = results.every(Boolean) ? 0 : 1;
