// npm run ai:test
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { keyProblem, usable, watchesVideo } from "../providers";
import { engineFrom, readEngine } from "../server";
import { aiHeaders, chosenAi, clearAi, getAi, mergeAi, pickAi, saveAi, siteEngine, subscribeAi } from "../settings";

// A browser, as far as the settings can tell
const storage = new Map<string, string>();
const events = new EventTarget();
Object.assign(globalThis, {
  window: events,
  localStorage: {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => void storage.set(k, v),
    removeItem: (k: string) => void storage.delete(k),
  },
});
storage.set("tabletop-tutor:ai", "claude");
storage.set("tabletop-tutor:key:claude", "sk-ant-old");
// Read before the tests start, since each of those begins with nothing connected
const movedIn = { engine: siteEngine(), left: storage.has("tabletop-tutor:key:claude"), kept: getAi() };

test("keys from Tabletop Tutor move in once, and anything newer wins", () => {
  assert.deepEqual(movedIn.engine, { provider: "claude", model: "claude-opus-5-6", key: "sk-ant-old" });
  assert.equal(movedIn.left, false);
  mergeAi(movedIn.kept);
  mergeAi({ "key.claude": { v: "sk-ant-new", at: 50 } });
  assert.equal(siteEngine()?.key, "sk-ant-new");
  clearAi();
  assert.equal(siteEngine(), null);
});

beforeEach(() => clearAi());

test("with a key but no choice made, the AI with the key is the one", () => {
  mergeAi({ "key.gemini": { v: "AIza123", at: 5 } });
  assert.equal(siteEngine()?.provider, "gemini");
});

test("keys and models", () => {
  assert.equal(keyProblem("claude", "sk-ant-abc"), "");
  assert.match(keyProblem("openai", "sk-ant-abc"), /Choose Claude/);
  assert.match(keyProblem("claude", "sk-proj-abc"), /Choose ChatGPT/);
  assert.match(keyProblem("claude", "two words"), /no spaces/);
  const yes = { claude: ["claude-opus-5-6", "claude-opus-5", "claude-haiku-5-5"], openai: ["gpt-6.2-sol", "gpt-6-luna", "gpt-7"], gemini: ["gemini-4-neon", "gemini-helium", "gemini-3.8-flash"] };
  const no = { claude: ["claude-haiku-4-5", "claude-opus-4-8"], openai: ["gpt-5.6-sol", "gpt-6-audio", "gpt-image-2", "o5"], gemini: ["gemini-2.5-flash", "gemini-3.1-flash-image", "gemini-embedding-001"] };
  for (const p of ["claude", "openai", "gemini"] as const) {
    for (const m of yes[p]) assert.ok(usable(p, m), m);
    for (const m of no[p]) assert.ok(!usable(p, m), m);
  }
});

test("Astra is where a new person starts, and the only one that watches video", () => {
  const ai = chosenAi(getAi());
  assert.equal(ai.model, "gpt-6.3-astra");
  assert.equal(ai.ready, false);
  assert.ok(watchesVideo("openai", ai.model));
  assert.ok(!watchesVideo("openai", "gpt-6.2-sol") && !watchesVideo("claude", "claude-opus-5-6"));
});

test("the same object comes back until something changes, and listeners hear about it", () => {
  let heard = 0;
  const stop = subscribeAi(() => heard++);
  saveAi({ ai: "gemini", "key.gemini": "AIza123", "model.gemini": "gemini-4-carbon" });
  assert.equal(getAi(), getAi());
  assert.equal(heard, 1);
  assert.deepEqual(siteEngine(), { provider: "gemini", model: "gemini-4-carbon", key: "AIza123" });
  // Another tab writes to the same storage
  storage.set("boomcat:ai", JSON.stringify({ ai: { v: "openai", at: 9e15 }, "key.openai": { v: "sk-1", at: 9e15 } }));
  events.dispatchEvent(Object.assign(new Event("storage"), { key: "boomcat:ai" }));
  assert.equal(heard, 2);
  assert.equal(siteEngine()?.key, "sk-1");
  stop();
});

test("merging takes only what's newer, and a removed key stays removed", () => {
  saveAi({ ai: "openai", "key.openai": "sk-1" });
  const at = getAi()["key.openai"]!.at;
  saveAi({ "key.openai": "" });
  mergeAi({ "key.openai": { v: "sk-1", at }, "key.claude": { v: "sk-ant-2", at } });
  assert.equal(siteEngine(), null);
  assert.equal(getAi()["key.claude"]!.v, "sk-ant-2");
});

test("junk in storage is ignored", () => {
  assert.deepEqual(pickAi({ ai: { v: "hal", at: 1 }, "key.openai": { v: 5, at: 1 }, country: { v: "US", at: 1 } }), {});
  storage.set("boomcat:ai", "{oops");
  assert.deepEqual(getAi(), {});
});

test("the server reads back what the browser sends, and checks it", () => {
  assert.deepEqual(aiHeaders(), {});
  saveAi({ ai: "claude", "key.claude": "sk-ant-12345", "model.claude": "claude-sonnet-5-6" });
  const sent = aiHeaders();
  assert.deepEqual(engineFrom((name) => sent[name]), siteEngine());
  assert.equal(engineFrom(() => undefined), null);
  assert.equal(readEngine({ provider: "openai", model: "gpt-6.3-astra", key: "has spaces in it" }), null);
  assert.equal(readEngine({ provider: "openai", model: "../../etc", key: "sk-12345678" })?.model, "gpt-6.3-astra");
});
