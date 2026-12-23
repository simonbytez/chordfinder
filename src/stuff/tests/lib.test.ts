// npm run stuff:test
import assert from "node:assert/strict";
import { test } from "node:test";
import { usable, keyProblem } from "../lib/ai/providers";
import { inventoryText, readBox, readJson } from "../lib/ai/tasks";
import { dayTime, isoDay } from "../lib/dates";
import { toCsv } from "../lib/export";
import { blankItem, placeAndInside, placeName, worth } from "../lib/items";
import { mergeRecords, mergeSettings, purge, purgeable, readStuffFile, settingsToShare } from "../lib/merge";
import { readMoney } from "../lib/money";
import { readLine, readList } from "../lib/parse";
import { find, oneSlip, readQuery } from "../lib/search";
import { byPlace, history, looseEnds, ticks, totals } from "../lib/stats";
import type { Item, Place, Settings, Valuation } from "../lib/types";

const NOW = new Date(2026, 11, 22, 12).getTime();
const DAY = 86_400_000;
const price = (mid: number, at = NOW, more: Partial<Valuation> = {}): Valuation => ({ at, low: mid * 0.8, mid, high: mid * 1.2, replace: null, by: "you", ...more });
let n = 0;
const item = (name: string, more: Partial<Item> = {}): Item => ({ ...blankItem(NOW - n++ * 1000), name, id: name, ...more });
const place = (id: string, name: string, parentId = ""): Place => ({ id, name, parentId, note: "", createdAt: 1, updatedAt: 1 });
const places = new Map([place("g", "Garage"), place("s", "Shelf 2", "g"), place("k", "Kitchen")].map((p) => [p.id, p]));

// Two devices, each with the full state, syncing through one file the way sync.ts does
type Device = Map<string, Item>;
function sync(d: Device, drive: { items: Item[] }) {
  const { incoming, remoteBehind } = mergeRecords(d, drive.items);
  for (const i of incoming) d.set(i.id, i);
  if (remoteBehind) drive.items = structuredClone([...d.values()]);
}

test("devices end up the same whatever order they sync in", () => {
  const phone: Device = new Map([["a", item("a", { updatedAt: 5, notes: "phone" })], ["b", item("b", { updatedAt: 1 })]]);
  const laptop: Device = new Map([["a", item("a", { updatedAt: 9, notes: "laptop" })], ["c", item("c", { updatedAt: 2, deletedAt: 2 })]]);
  const drive = { items: [] as Item[] };
  sync(phone, drive); sync(laptop, drive); sync(phone, drive);
  assert.equal(phone.get("a")!.notes, "laptop");
  assert.deepEqual([...phone.keys()].sort(), ["a", "b", "c"]);
  assert.deepEqual(Object.fromEntries(phone), Object.fromEntries(laptop));
});

test("an upload that overwrites another device's heals on the next sync", () => {
  const phone: Device = new Map([["a", item("a", { updatedAt: 1 })]]);
  const laptop: Device = new Map([["b", item("b", { updatedAt: 1 })]]);
  // Both read an empty Drive, then both write. The laptop's lands last.
  const drive = { items: [...laptop.values()] };
  sync(phone, drive); sync(laptop, drive);
  assert.deepEqual([...laptop.keys()].sort(), ["a", "b"]);
  assert.equal(drive.items.length, 2);
});

test("a tie picks the same copy on both sides, and settles", () => {
  const a = item("x", { updatedAt: 7, notes: "one" });
  const b = { ...a, notes: "two" };
  const left: Device = new Map([["x", a]]);
  const right: Device = new Map([["x", b]]);
  const drive = { items: [] as Item[] };
  sync(left, drive); sync(right, drive); sync(left, drive); sync(right, drive);
  assert.equal(left.get("x")!.notes, right.get("x")!.notes);
  assert.equal(mergeRecords(left, drive.items).remoteBehind, false);
});

test("settings merge one at a time", () => {
  const mine: Settings = { ai: { v: "claude", at: 5 }, "key.claude": { v: "k1", at: 5 } };
  const theirs: Settings = { ai: { v: "gemini", at: 9 }, "key.gemini": { v: "k2", at: 9 } };
  const m = mergeSettings(mine, theirs);
  assert.equal(m.settings.ai!.v, "gemini");
  assert.equal(m.settings["key.claude"]!.v, "k1");
  assert.equal(m.settings["key.gemini"]!.v, "k2");
  assert.ok(m.changed && m.remoteBehind);
  assert.equal(mergeSettings(m.settings, m.settings).remoteBehind, false);
});

test("keys stay on the device when key syncing is off", () => {
  const s: Settings = { "key.claude": { v: "secret", at: 1 }, country: { v: "US", at: 1 } };
  assert.ok(settingsToShare(s)["key.claude"]);
  const off = settingsToShare({ ...s, syncKeys: { v: false, at: 2 } });
  assert.ok(!JSON.stringify(off).includes("secret"));
  assert.equal(off.country!.v, "US");
});

test("the trash empties after 30 days and keeps nothing private", () => {
  const old = item("old", { deletedAt: NOW - 31 * DAY, notes: "private", serial: "123", updatedAt: NOW - 31 * DAY });
  assert.deepEqual(purgeable([old, item("new", { deletedAt: NOW - DAY }), item("kept")], NOW).map((i) => i.id), ["old"]);
  const p = purge(old, NOW);
  assert.ok(p.purged && p.updatedAt > old.updatedAt && !JSON.stringify(p).includes("private") && p.serial === "");
  assert.deepEqual(purgeable([p], NOW), []);
});

test("only Magpie files are read", () => {
  assert.throws(() => readStuffFile({ items: [] }));
  assert.throws(() => readStuffFile(null));
  assert.throws(() => readStuffFile({ app: "magpie", version: 2, items: [], places: [] }), /newer/);
  assert.equal(readStuffFile({ app: "magpie", version: 1, items: [item("a"), null, { id: 3 }], places: [] }).items.length, 1);
});

test("typed lines", () => {
  const d = readLine("- 3x Lodge skillet $20.50 @Kitchen > Drawer #cast-iron")!;
  assert.deepEqual([d.name, d.qty, d.mid, d.place, d.tags], ["Lodge skillet", 3, 20.5, "Kitchen > Drawer", ["cast-iron"]]);
  assert.deepEqual([readLine("Tent (2)")!.qty, readLine("Tent x4")!.qty, readLine("2024 calendar")!.qty], [2, 4, 1]);
  assert.equal(readLine("2024 calendar")!.name, "2024 calendar");
  const e = readLine("Drill @Garage, $1,200")!;
  assert.deepEqual([e.name, e.place, e.mid], ["Drill", "Garage", 1200]);
  assert.deepEqual(readList("Lamp\n\n  \n1. Rug\n$5").map((x) => x.name), ["Lamp", "Rug"]);
});

test("amounts as people write them", () => {
  for (const [s, v] of [["$1,200.50", 1200.5], ["1200", 1200], ["1.200,50 €", 1200.5], ["1,200", 1200], ["12.5", 12.5], ["1.234.567", 1234567], ["", null], ["free", null]] as const) {
    assert.equal(readMoney(s), v, s);
  }
});

const shelf = [
  item("Café espresso machine", { placeId: "k", category: "Kitchen", values: [price(400)], brand: "Breville" }),
  item("Drill", { placeId: "s", tags: ["power-tools"], values: [price(60)], qty: 2, status: "lent", lentTo: "Sam", dueBack: "2026-12-01" }),
  item("Hand drill bits", { placeId: "g" }),
  item("Old bike", { status: "sold", soldFor: 90, soldOn: "2026-11-01", values: [price(100, NOW - 200 * DAY)] }),
];
const names = (q: string, f = {}, sort: Parameters<typeof find>[4] = "best") => find(shelf, places, q, f, sort, "2026-12-22").map((i) => i.name);

test("searching", () => {
  assert.deepEqual(names("cafe"), ["Café espresso machine"]);
  assert.deepEqual(names("drill"), ["Drill", "Hand drill bits"]);
  assert.deepEqual(names("drlil"), ["Drill", "Hand drill bits"], "one typo");
  assert.deepEqual(names("in:garage"), ["Drill", "Hand drill bits"], "a shelf in the garage counts");
  assert.deepEqual(names("#power"), ["Drill"]);
  assert.deepEqual(names(">100"), ["Café espresso machine", "Drill"], "worth counts the quantity");
  assert.deepEqual(names("<150"), ["Drill"]);
  assert.deepEqual(names("sam"), ["Drill"]);
  assert.deepEqual(names("is:overdue"), ["Drill"]);
  assert.deepEqual(names("no:price"), ["Hand drill bits"]);
  assert.deepEqual(names("bike"), [], "sold things stay out of the way");
  assert.deepEqual(names("bike is:sold"), ["Old bike"]);
  assert.deepEqual(names("", { placeId: "g" }).length, 2);
  assert.deepEqual(names("", { status: "sold" }), ["Old bike"]);
  assert.deepEqual(names("", {}, "high")[0], "Café espresso machine");
  assert.deepEqual(names("zzzz"), []);
  assert.deepEqual(readQuery('in:"living room" "red lamp"'), { words: ["red lamp"], tags: [], places: ["living room"], is: [], no: [], min: null, max: null });
});

test("one slip", () => {
  for (const [a, b, ok] of [["lamp", "lamp", 1], ["lamp", "lamps", 1], ["lamp", "damp", 1], ["lamp", "lmap", 1], ["lamp", "clamps", 0], ["lamp", "limb", 0]] as const) {
    assert.equal(oneSlip(a, b), !!ok, `${a} ${b}`);
  }
});

test("places can nest, and a loop doesn't hang", () => {
  assert.equal(placeName(places, "s"), "Garage › Shelf 2");
  assert.deepEqual([...placeAndInside([...places.values()], "g")].sort(), ["g", "s"]);
  const loop = new Map([place("a", "A", "b"), place("b", "B", "a")].map((p) => [p.id, p]));
  assert.equal(placeName(loop, "a"), "B › A");
});

test("totals and history", () => {
  const mine = shelf.filter((i) => i.status !== "sold");
  const t = totals(mine, "sell");
  assert.deepEqual([t.things, t.priced, t.total], [4, 2, 520]);
  assert.equal(worth(shelf[2]), null);
  assert.deepEqual(byPlace(mine, places, "sell").map((s) => [s.label, s.total, s.count]), [["Kitchen", 400, 1], ["Garage", 120, 3]]);
  const h = history(shelf, "sell", NOW);
  assert.equal(h[0].total, 100, "the bike, before it sold");
  assert.equal(h[h.length - 1].total, 520);
  assert.ok(h.some((p) => p.total === 0), "nothing priced between the sale and now");
  assert.deepEqual(history([], "sell", NOW), []);
  const oneUp = item("up", { values: [price(10, NOW - 10 * DAY), price(30, NOW, { replace: 99 })] });
  assert.equal(totals([oneUp], "replace").total, 99);
  assert.deepEqual(looseEnds(mine, places, NOW, "2026-12-22").map((e) => [e.id, e.items.length]), [["overdue", 1], ["price", 1], ["photo", 3]]);
});

test("axis ticks cover the top", () => {
  assert.deepEqual(ticks(520), [0, 200, 400, 600]);
  assert.deepEqual(ticks(0), [0, 1]);
  for (const m of [1, 7, 99, 1000, 123456]) assert.ok(ticks(m).at(-1)! >= m && ticks(m).length <= 6);
});

test("dates are local and checked", () => {
  assert.equal(isoDay(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  assert.equal(dayTime("2026-02-31"), null);
  assert.equal(dayTime("2026-02-28"), new Date(2026, 1, 28).getTime());
});

test("CSV quotes what it has to and never carries a formula", () => {
  const csv = toCsv([item('6" ruler, steel', { notes: "=HYPERLINK(1)", placeId: "s" })], places);
  assert.ok(csv.includes('"6"" ruler, steel"') && csv.includes("'=HYPERLINK(1)") && csv.includes("Garage › Shelf 2"));
});

test("JSON is found in whatever the AI wraps it in", () => {
  assert.deepEqual(readJson('{"a":1}'), { a: 1 });
  assert.deepEqual(readJson('Here you go {ok}:\n```json\n{"a":{"b":2}}\n```\nDone'), { a: { b: 2 } });
  assert.deepEqual(readJson('I looked. {"a":[{"b":2}]} Hope that helps'), { a: [{ b: 2 }] });
  assert.throws(() => readJson("Sorry, no."), /didn’t come out right/);
});

test("boxes from each AI", () => {
  const im = { w: 1000, h: 500 };
  assert.deepEqual(readBox([100, 50, 300, 250], "claude", im), [0.1, 0.1, 0.3, 0.5]);
  assert.deepEqual(readBox([100, 200, 500, 600], "gemini", im), [0.2, 0.1, 0.6, 0.5]);
  assert.deepEqual(readBox([-20, 0, 2000, 500], "openai", im), [0, 0, 1, 1]);
  for (const bad of [[1, 2, 3], [300, 50, 100, 250], ["a", 1, 2, 3], null, [5, 5, 6, 6]]) assert.equal(readBox(bad, "claude", im), null);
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

test("the inventory an AI reads has one line per thing", () => {
  const text = inventoryText([item("Two\nlines", { notes: "a\nb" }), shelf[1]], places);
  assert.equal(text.split("\n").length, 2);
  assert.match(text, /#2 \| Drill \| x2 .*in Garage › Shelf 2 .*worth 60 each .*lent to Sam, due 2026-12-01/);
});
