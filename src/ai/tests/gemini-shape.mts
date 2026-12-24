// Sends each kind of Gemini request the apps make to Google with a bad key.
// Google checks a request's shape before its key, so "API key not valid" means
// the shape is right, and no key is needed to find out. npm run ai:gemini-shape
import { schemaFor } from "../../lips/lib/read";
import { EXTRACTION_JSON_SCHEMA } from "../../lumenpulse/lib/ingestion/extract/schema";
import { SCHEMA as MOVIE } from "../../reel/server/identify";
import { buildRequest, toGemini } from "../../tutor/server/ai";
import { geminiRequest, type Ask } from "../run";

const image = { data: "/9j/4AAQSkZJRg==", w: 10, h: 10 };
const things = { type: "object", properties: { things: { type: "array", items: { type: "object", properties: { name: { type: "string" }, box: { type: "array", items: { type: "number" } } }, required: ["name", "box"], additionalProperties: false } } }, required: ["things"], additionalProperties: false };
const base: Ask = { system: "s", turns: [{ role: "user", text: "hi" }], effort: "low" };
const chat: Ask["turns"] = [...base.turns, { role: "assistant", text: "yes" }, { role: "user", text: "and?" }];
const page = { data: image.data, mediaType: "image/jpeg", source: "Rules", page: 1 };

const cases: Record<string, unknown> = {
  "magpie photos": geminiRequest({ ...base, images: [image], schema: things, effort: "medium" }),
  "magpie search": geminiRequest({ ...base, images: [image], searchFrom: "US" }),
  "magpie chat": geminiRequest({ ...base, turns: chat, schema: things }),
  "lips home": geminiRequest({ ...base, images: [image, image], schema: schemaFor("home"), effort: "medium" }),
  "lips bad": geminiRequest({ ...base, images: [image], schema: schemaFor("bad"), effort: "medium" }),
  "reel movie": geminiRequest({ ...base, schema: MOVIE }),
  "lumenpulse light": geminiRequest({ ...base, schema: EXTRACTION_JSON_SCHEMA }),
  "tutor outline": toGemini(buildRequest({ task: "outline", rules: "Some rules." })),
  "tutor pages": toGemini(buildRequest({ task: "transcribe", pages: [page] })),
  "tutor carries on": toGemini(buildRequest({ task: "ask", rules: "Some rules.", question: "How?", partial: "You" })),
};
const results = await Promise.all(Object.entries(cases).map(async ([name, body]) => {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-4-neon:generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": "bad" }, body: JSON.stringify(body),
  });
  const { error } = (await res.json()) as { error?: { message?: string } };
  const ok = /API key not valid/.test(error?.message ?? "");
  console.log(`${ok ? "ok  " : "BAD "} ${name}: ${error?.message}`);
  return ok;
}));
process.exitCode = results.every(Boolean) ? 0 : 1;
