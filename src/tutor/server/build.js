// Builds tutorials on the server, so a build carries on with the phone asleep
// or the tab closed. The page reads the rulebook (that needs a browser) and
// uploads its text and pictures; everything after that happens here.
//
// A build runs as a chain of steps, each its own request that fits inside the
// host's time limit (60 s). A step takes the build's lease, works until its
// time is nearly up, saves where it got to (the reply so far included), lets go
// of the lease and calls the next step. Everything a step does is saved on the
// game, so the next step picks up wherever the last one stopped. If the chain
// ever breaks, the page (while it's open) or the sweep (every ten minutes, from
// GitHub Actions) starts it again.
//
// A build on the visitor's own API key keeps that key with the build, sealed
// (see secret.js), and deletes it when the build stops for any reason.
import { randomBytes } from 'crypto';
import { db } from './store';
import { buildRequest, stream, describe, NAME, COMPANY } from './ai';
import { seal, unseal, workerToken } from './secret';
import { withGrid, cropFigure } from './images';
import { BUILDING, EXPECTED, START, planFrom, partialJson, parseJson, metaFrom, tableBrief } from '../lib/plan';
import { normalizeBoard, normalizeLesson, lessonToMarkdown } from '../lib/table';

const STEP_MS = (Number(process.env.TUTOR_STEP_SECONDS) || 46) * 1000;
const LEASE_MS = STEP_MS + 20000;
// Not worth starting a reply, or cutting out the pictures, with less time than these.
// (A fresh step always has more, so a build can't keep handing over without doing anything.)
const MIN_ROUND_MS = Math.min(10000, STEP_MS / 3);
const MIN_CROP_MS = Math.min(15000, STEP_MS / 2);
const SAVE_EVERY = 1200;
const MAX_ROUNDS = 12;
const MAX_FIGURES = 40;
const VIEW_WIDTH = 1100;   // what the AI is shown of each page
const BOARD_VIEW = 1200;
const FIGURE_PAGES = 5;    // pages looked through per request
const SCAN_PAGES = 4;      // scanned pages transcribed per request
const SCAN_BYTES = 3000000;
const GIVE_UP_MS = 6 * 3600000;   // a build that hasn't moved in this long is called off

class Yield extends Error {}      // out of time: the next step carries on
class Stopped extends Error {}    // paused, or someone else took the build over
class Failed extends Error {
  constructor(message, kind = '') {
    super(message);
    this.kind = kind;
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const bytes = bin => {
  const v = bin && typeof bin.value === 'function' ? bin.value() : bin;
  return Buffer.from(v.buffer, v.byteOffset, v.byteLength);
};

function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {});
  o[keys[keys.length - 1]] = value;
}

// One step's hold on a build: its copy of the game, and the changes waiting to be saved
class Step {
  constructor(d, game, leaseId, started) {
    this.d = d;
    this.games = d.collection('games');
    this.game = game;
    this.job = game.job;
    this.id = game._id;
    this.leaseId = leaseId;
    this.deadline = started + STEP_MS;
    this.name = NAME[this.job.ai] || 'Claude';
    this.key = this.job.ai === 'jared' ? null : unseal(this.job.key);
    this.dirty = {};
    this.savedAt = 0;
    this.queue = Promise.resolve();
    this.lost = false;
    this.stopAsked = false;
    this.ctrl = null;
    this.thinking = '';
  }

  timeLeft() {
    return this.deadline - Date.now();
  }

  // Changes the game; keys can be dotted paths. Saves now and then, or now with `save`.
  set(patch, save) {
    for (const [k, v] of Object.entries(patch)) {
      setPath(this.game, k, v);
      this.dirty[k] = v;
    }
    if (save || Date.now() - this.savedAt > SAVE_EVERY) return this.save();
    return this.queue;
  }

  setJob(patch) {
    return this.set(Object.fromEntries(Object.entries(patch).map(([k, v]) => [`job.${k}`, v])));
  }

  save() {
    this.savedAt = Date.now();
    const patch = this.dirty;
    this.dirty = {};
    this.queue = this.queue.then(() => this.write(patch));
    return this.queue;
  }

  async write(patch) {
    if (this.lost) return;
    const now = Date.now();
    // Only while this step still holds the lease; the answer says whether a pause was asked for
    const doc = await this.games.findOneAndUpdate(
      { _id: this.id, 'job.leaseId': this.leaseId },
      { $set: { ...patch, updatedAt: now, 'job.beat': now } },
      { returnDocument: 'after', projection: { 'job.stop': 1 } },
    );
    if (!doc) { this.lost = true; this.abort(); }
    else if (doc.job && doc.job.stop) { this.stopAsked = true; this.abort(); }
  }

  abort() {
    if (this.ctrl) this.ctrl.abort();
  }

  check() {
    if (this.lost || this.stopAsked) throw new Stopped();
  }

  // Lets the next step take over
  async release() {
    await this.save();
    if (this.lost) return;
    await this.games.updateOne({ _id: this.id, 'job.leaseId': this.leaseId }, { $set: { 'job.leaseUntil': null, 'job.leaseId': null } });
  }

  // The build is over for now: saves how it ended and forgets the visitor's key
  async end(patch) {
    this.set(patch);
    await this.save();
    if (this.lost) return;
    const forget = patch.status === 'ready' ? { job: '' } : { 'job.key': '', 'job.leaseUntil': '', 'job.leaseId': '', 'job.call': '', 'job.stop': '' };
    await this.games.updateOne({ _id: this.id, 'job.leaseId': this.leaseId }, { $set: { updatedAt: Date.now() }, $unset: forget });
  }

  // One AI task, carried on across rounds and steps until it's finished. The
  // reply so far is saved with the build, so a step that runs out of time
  // leaves it for the next one. `onText(all)` follows the reply as it grows.
  async run(callKey, task, payload, { onText } = {}) {
    const saved = this.job.call;
    const call = saved && saved.key === callKey ? saved : { key: callKey, partial: '', quick: false, rounds: 0, failures: 0 };
    this.setJob({ call });
    if (call.partial && onText) onText(call.partial);
    for (;;) {
      this.check();
      if (this.timeLeft() < MIN_ROUND_MS) throw new Yield();
      if (call.rounds >= MAX_ROUNDS) throw new Failed('That reply ran too long.');
      const request = buildRequest({ task, ...payload, ...(call.partial ? { partial: call.partial } : {}), ...(call.quick ? { quick: true } : {}) });
      if (typeof request === 'string') throw new Failed(request);
      call.rounds++;
      const before = call.partial.length;
      const ctrl = new AbortController();
      this.ctrl = ctrl;
      const timer = setTimeout(() => ctrl.abort(), Math.max(1000, this.timeLeft()));
      let result;
      try {
        result = await stream({
          ai: this.job.ai, key: this.key, model: this.job.model, request, signal: ctrl.signal,
          send: ev => {
            if (ev.type === 'text') {
              call.partial += ev.text;
              this.setJob({ call });
              if (onText) onText(call.partial);
            } else if (ev.type === 'think') {
              this.thinking = (this.thinking + ev.text).slice(-400);
              this.set({ thinking: this.thinking });
            }
          },
        });
      } catch (err) {
        if (ctrl.signal.aborted) {
          this.check();
          // Cut off while still thinking: ask for less thinking next time
          if (call.partial.length === before) call.quick = true;
          this.setJob({ call });
          throw new Yield();
        }
        const info = describe(err, this.job.ai, this.job.model);
        if (!info.retry) throw new Failed(info.message, info.kind || '');
        call.failures++;
        this.setJob({ call });
        if (call.failures > 3) throw new Failed(info.message);
        await sleep(1500 * call.failures);
        continue;
      } finally {
        clearTimeout(timer);
        this.ctrl = null;
      }
      if (result.stop === 'refusal') throw new Failed(`${this.name} declined to answer that.`);
      if (result.stop !== 'max_tokens') {
        this.setJob({ call: null, crashes: 0 });
        return call.partial;
      }
      // Ran out of room in one reply: carry on in another
      call.failures = 0;
      this.setJob({ call });
    }
  }
}

// ---------- The build itself ----------

async function pipeline(b) {
  if (b.job.ai !== 'jared' && !b.key) throw new Failed(`Add your ${COMPANY[b.job.ai]} API key again to carry on.`, 'key');
  const rulesDoc = await b.d.collection('rules').findOne({ _id: b.id });
  if (!rulesDoc) throw new Failed('The rulebook for this game is missing. Add the rules again to rebuild.');

  // 1. The rules, once any scanned pages are transcribed
  const rules = rulesDoc.text || await transcribe(b, rulesDoc);

  // 2. The board, cards and components in the rulebook's pictures. A tutorial
  // can do without them, so a problem here doesn't stop the build.
  if (!b.game.artDone) {
    try {
      await findFigures(b);
    } catch (err) {
      if (err instanceof Yield || err instanceof Stopped || (err instanceof Failed && err.kind)) throw err;
      if (!(err instanceof Failed)) console.error('tutor figures:', err);
      await b.d.collection('art').deleteMany({ game: b.id, kind: 'page' });
      b.setJob({ found: null, figBatch: null });
      b.set({ artDone: true }, true);
    }
  }

  // 3. Plan the lessons
  if (!b.game.outline) {
    b.set({ status: 'planning', stage: 'Reading the rulebook and planning your lessons', progress: 0.16, thinking: '' }, true);
    b.thinking = '';
    const json = await b.run('outline', 'outline', { rules }, {
      onText: all => {
        const o = partialJson(all.slice(all.indexOf('{')));
        if (!o) return;
        const lessons = Array.isArray(o.lessons) ? o.lessons.filter(l => l && l.title) : [];
        b.set({ ...metaFrom(o), draftLessons: lessons.map(l => l.title), progress: 0.16 + Math.min(0.05, all.length / 40000) });
      },
    });
    let outline;
    try { outline = JSON.parse(json.slice(json.indexOf('{'), json.lastIndexOf('}') + 1)); } catch { throw new Failed(`${b.name}’s lesson plan came back garbled. Try again.`); }
    if (!Array.isArray(outline.lessons) || !outline.lessons.length) throw new Failed(`${b.name} couldn’t find enough rules to plan lessons from.`);
    b.set({ ...metaFrom(outline), outline, plan: planFrom(outline), draftLessons: null, progress: 0.21 }, true);
  }

  const { plan, outline } = b.game;
  const slim = { title: outline.title, lessons: outline.lessons.map(l => ({ title: l.title, summary: l.summary })) };
  const figures = b.game.figures || [];
  const tries = b.job.tries || {};

  // 4. Design the table, drawing it as it arrives
  if (!b.game.board && !b.game.noBoard) {
    b.set({ status: 'planning', stage: 'Setting up the table', progress: 0.22, thinking: '' }, true);
    b.thinking = '';
    const views = await boardViews(b, figures);
    let board = null;
    for (let attempt = tries.board || 0; attempt < 2 && !board; attempt++) {
      const json = await b.run(`board:${attempt}`, 'board', { rules, outline: slim, figures, views }, {
        onText: all => {
          const o = partialJson(all.slice(Math.max(0, all.indexOf('{'))));
          if (o) b.set({ draftBoard: o, progress: 0.22 + Math.min(0.07, all.length / 200000) });
        },
      });
      try {
        const raw = parseJson(json);
        if (normalizeBoard(raw, figures).spaces.length) board = raw;
      } catch {}
      if (!board) { tries.board = attempt + 1; b.setJob({ tries }); }
    }
    // Without a table the lessons are written as text instead
    b.set(board ? { board, draftBoard: null, progress: START } : { noBoard: true, draftBoard: null, progress: START }, true);
  }

  // 5. Write each section
  const table = b.game.board ? normalizeBoard(b.game.board, figures) : null;
  for (let i = 0; i < plan.length; i++) {
    const item = plan[i];
    if (b.game.done && b.game.done[item.key]) continue;
    const label = item.kind === 'lesson' ? `Writing lesson ${item.index} of ${item.total}: ${item.title}` : `Writing ${item.title.toLowerCase()}`;
    const base = START + (1 - START) * i / plan.length;
    b.set({ status: 'writing', stage: label, current: item.key, thinking: '', progress: base, [`sections.${item.key}`]: '' }, true);
    b.thinking = '';
    const share = (1 - START) / plan.length;
    const onProgress = all => base + share * Math.min(0.95, all.length / (EXPECTED[item.kind] || 5000));
    if (item.kind === 'lesson' && table && !tries[`text:${item.key}`]) {
      const raw = await writeLesson(b, item, { rules, slim, figures, table, onProgress, tries });
      if (raw) {
        const lesson = normalizeLesson(raw, table, figures);
        b.set({ [`lessons.${item.key}`]: raw, lessonDraft: null, [`sections.${item.key}`]: lessonToMarkdown(lesson), [`done.${item.key}`]: true }, true);
        continue;
      }
      tries[`text:${item.key}`] = 1;
      b.setJob({ tries });
      b.set({ lessonDraft: null });
    }
    const text = await b.run(`section:${item.key}`, 'section', { rules, outline: slim, section: item, figures }, {
      onText: all => b.set({ [`sections.${item.key}`]: all, progress: onProgress(all) }),
    });
    b.set({ [`sections.${item.key}`]: text.trim(), [`done.${item.key}`]: true }, true);
  }
}

// One lesson as a scene to play. Returns its data, or null if the AI couldn't
// produce a usable one (the lesson is then written as text).
async function writeLesson(b, item, { rules, slim, figures, table, onProgress, tries }) {
  for (let attempt = tries[item.key] || 0; attempt < 2; attempt++) {
    const json = await b.run(`lesson:${item.key}:${attempt}`, 'lesson', { rules, outline: slim, board: tableBrief(b.game.board), figures, section: item }, {
      onText: all => {
        const o = partialJson(all.slice(Math.max(0, all.indexOf('{'))));
        const titles = o && Array.isArray(o.steps) ? o.steps.map(st => st && st.title).filter(Boolean) : [];
        b.set({ lessonDraft: { key: item.key, titles }, progress: onProgress(all) });
      },
    });
    try {
      const raw = parseJson(json);
      if (normalizeLesson(raw, table, figures).steps.length >= 3) return raw;
    } catch {}
    tries[item.key] = attempt + 1;
    b.setJob({ tries });
  }
  return null;
}

// Transcribes the scanned pages a few at a time, then puts the rulebook's text together
async function transcribe(b, rulesDoc) {
  const art = b.d.collection('art');
  const rulesCol = b.d.collection('rules');
  const sources = rulesDoc.sources || [];
  const total = sources.reduce((n, s) => n + (s.scanned || 0), 0);
  for (;;) {
    const waiting = await art.find({ game: b.id, kind: 'scan' }, { sort: { order: 1 }, limit: SCAN_PAGES }).toArray();
    if (!waiting.length) break;
    const batch = [];
    let size = 0;
    for (const s of waiting) {
      if (batch.length && size + s.data.length() > SCAN_BYTES) break;
      batch.push(s);
      size += s.data.length();
    }
    const left = await art.countDocuments({ game: b.id, kind: 'scan' });
    const done = Math.max(0, total - left);
    b.set({ status: 'reading', stage: `Transcribing scanned pages: ${done} of ${total}`, progress: 0.02 + 0.08 * done / Math.max(1, total) }, true);
    const text = await b.run(`transcribe:${batch[0]._id}`, 'transcribe', {
      pages: batch.map(s => ({ data: s.data.toString('base64'), mediaType: s.mediaType, page: s.page, source: s.name })),
    });
    // Split the transcription back into its pages
    const byPage = {};
    let current = batch[0].page;
    for (const line of text.split('\n')) {
      const m = line.match(/^\s*\[Page (\d+)\]\s*$/i);
      if (m) { current = Number(m[1]); continue; }
      (byPage[current] = byPage[current] || []).push(line);
    }
    const patch = {};
    for (const s of batch) {
      const entry = sources[s.source];
      if (!entry) continue;
      const t = (byPage[s.page] || []).join('\n').trim();
      entry.texts[s.page - 1] = [entry.texts[s.page - 1], t].filter(Boolean).join('\n');
      patch[`sources.${s.source}.texts.${s.page - 1}`] = entry.texts[s.page - 1];
    }
    if (Object.keys(patch).length) await rulesCol.updateOne({ _id: b.id }, { $set: patch });
    await art.deleteMany({ _id: { $in: batch.map(s => s._id) } });
  }

  const parts = [];
  for (const s of sources) {
    parts.push(`[Source: ${s.name}]`);
    (s.texts || []).forEach((t, i) => { if (s.kind !== 'text') parts.push(`[Page ${i + 1}]`); parts.push(t || ''); });
  }
  const text = parts.join('\n').trim();
  if (text.replace(/\[(Source|Page)[^\]]*\]/g, '').replace(/\s/g, '').length < 200) {
    throw new Failed("There's hardly any text in those files. Try a different PDF, clearer photos, or paste the rules.");
  }
  await rulesCol.updateOne({ _id: b.id }, { $set: { text }, $unset: { sources: '' } });
  return text;
}

// Has the AI look through the rulebook's pictures for the board, cards and
// components, then cuts those out
async function findFigures(b) {
  const art = b.d.collection('art');
  const pages = await art.find({ game: b.id, kind: 'page' }, { sort: { order: 1 }, projection: { data: 0 } }).toArray();
  if (!pages.length) {
    b.set({ artDone: true }, true);
    return;
  }
  const batches = [];
  for (let i = 0; i < pages.length; i += FIGURE_PAGES) batches.push(pages.slice(i, i + FIGURE_PAGES));
  const found = b.job.found || [];
  for (let i = b.job.figBatch || 0; i < batches.length; i++) {
    const seen = Math.min(pages.length, i * FIGURE_PAGES);
    b.set({ status: 'reading', stage: `Looking through the rulebook’s pictures: ${seen} of ${pages.length} pages`, progress: 0.11 + 0.05 * i / batches.length }, true);
    // Drawing the grids takes a moment, so don't start without time to use them
    if (b.timeLeft() < MIN_ROUND_MS + 4000) throw new Yield();
    const full = await art.find({ _id: { $in: batches[i].map(p => p._id) } }, { sort: { order: 1 } }).toArray();
    const views = [];
    for (const p of full) views.push({ data: await withGrid(bytes(p.data), VIEW_WIDTH), mediaType: 'image/jpeg', page: p.page, source: p.source });
    const json = await b.run(`figures:${i}`, 'figures', { pages: views });
    let out = {};
    try { out = parseJson(json); } catch {}
    for (const f of Array.isArray(out.figures) ? out.figures : []) {
      const src = batches[i].find(p => p.page === f.page && (!f.source || p.source === f.source)) || batches[i].find(p => p.page === f.page);
      const box = Array.isArray(f.box) ? f.box.map(Number) : [];
      if (!src || box.length !== 4 || box.some(n => !Number.isFinite(n))) continue;
      const clean = [Math.max(0, box[0]), Math.max(0, box[1]), Math.min(100, box[2]), Math.min(100, box[3])];
      if (clean[2] - clean[0] < 2 || clean[3] - clean[1] < 2) continue;
      found.push({ kind: f.kind, name: f.name, caption: f.caption, page: f.page, whole: !!f.whole, box: clean, source: src.source, from: src._id });
    }
    b.setJob({ found, figBatch: i + 1 });
    await b.save();
  }

  b.set({ stage: 'Cutting out the rulebook’s pictures', progress: 0.16 }, true);
  if (b.timeLeft() < MIN_CROP_MS) throw new Yield();
  // Boards first, so a long list of cards never pushes them out
  const rank = { board: 0, map: 0, 'player-mat': 1, card: 2, tile: 2, token: 3, component: 3, setup: 4, example: 5 };
  found.sort((x, y) => (rank[x.kind] ?? 6) - (rank[y.kind] ?? 6));
  const figures = [];
  const docs = [];
  const pageCache = new Map();
  for (const f of found.slice(0, MAX_FIGURES)) {
    if (!pageCache.has(f.from)) {
      const p = await art.findOne({ _id: f.from });
      pageCache.set(f.from, p ? bytes(p.data) : null);
    }
    const image = pageCache.get(f.from);
    if (!image) continue;
    const part = await cropFigure(image, f.box, f.kind === 'board' || f.kind === 'map' ? 1800 : 900);
    const meta = {
      id: `fig-${figures.length + 1}`, kind: String(f.kind || 'other').slice(0, 20), name: String(f.name || '').slice(0, 80),
      caption: String(f.caption || '').slice(0, 200), page: f.page, source: f.source, whole: !!f.whole, w: part.w, h: part.h,
    };
    figures.push(meta);
    docs.push({ _id: `${b.id}:${meta.id}`, game: b.id, owner: b.game.owner, kind: 'figure', order: figures.length, meta, data: part.data });
  }
  await art.deleteMany({ game: b.id, kind: 'figure' });
  if (docs.length) await art.insertMany(docs);
  await art.deleteMany({ game: b.id, kind: 'page' });
  b.setJob({ found: null, figBatch: null });
  b.set({ figures, artDone: true }, true);
}

// The board pictures to show the AI while it designs the table, with position grids
async function boardViews(b, figures) {
  const wanted = figures.filter(f => f.kind === 'board' || f.kind === 'map').slice(0, 2);
  const out = [];
  for (const f of wanted) {
    const doc = await b.d.collection('art').findOne({ _id: `${b.id}:${f.id}` });
    if (doc) out.push({ id: f.id, mediaType: 'image/jpeg', data: await withGrid(bytes(doc.data), BOARD_VIEW) });
  }
  return out;
}

// ---------- Running the steps ----------

// One step of a build. Returns what happened, for the logs.
export async function step(id, origin) {
  const d = await db();
  const games = d.collection('games');
  const leaseId = randomBytes(8).toString('hex');
  const started = Date.now();
  const game = await games.findOneAndUpdate(
    { _id: id, status: { $in: BUILDING }, 'job.ai': { $exists: true }, $or: [{ 'job.leaseUntil': null }, { 'job.leaseUntil': { $lt: started } }] },
    { $set: { 'job.leaseUntil': started + LEASE_MS, 'job.leaseId': leaseId, 'job.beat': started, 'job.origin': origin } },
    { returnDocument: 'after' },
  );
  if (!game) return 'idle';
  const b = new Step(d, game, leaseId, started);
  try {
    if (game.job.stop) throw new Stopped();
    await pipeline(b);
    await b.end({ status: 'ready', stage: 'Ready', current: null, thinking: '', progress: 1, error: null, errorKind: '' });
    return 'ready';
  } catch (err) {
    if (err instanceof Yield) {
      await b.release();
      if (!b.lost) await kick(id, origin);
      return 'continued';
    }
    if (err instanceof Stopped) {
      if (b.lost) return 'taken over';
      await b.end({ status: 'paused', stage: 'Paused', current: null, thinking: '' });
      return 'paused';
    }
    const failed = err instanceof Failed;
    if (!failed) {
      console.error('tutor build:', err);
      // Something unexpected, and often passing (the database dropped a connection, say): try again a few times
      const crashes = (b.job.crashes || 0) + 1;
      if (crashes <= 3) {
        try {
          b.setJob({ crashes });
          await b.release();
          await sleep(2000 * crashes);
          if (!b.lost) await kick(id, origin);
        } catch (again) {
          console.error('tutor build: couldn’t hand over after a problem:', again.message);
        }
        return 'retrying';
      }
    }
    await b.end({
      status: 'error', current: null, thinking: '',
      error: failed ? err.message : 'Something went wrong building the tutorial. Try again.', errorKind: failed ? err.kind : '',
    });
    return 'error';
  }
}

// Calls the next step. If that fails, the page or the sweep starts it later.
export async function kick(id, origin) {
  try {
    await (await db()).collection('games').updateOne({ _id: id }, { $set: { 'job.kickedAt': Date.now() } });
  } catch (err) {
    console.error(`tutor: couldn't note the next step for ${id}:`, err.message);
  }
  try {
    const res = await fetch(`${origin}/api/tutor/work`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-tutor-worker': workerToken(id) },
      body: JSON.stringify({ id }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) console.error(`tutor: the next step for ${id} answered ${res.status}`);
  } catch (err) {
    console.error(`tutor: couldn't start the next step for ${id}:`, err.message);
  }
}

// Starts a build, or carries one on. `fresh` starts the outline and lessons over.
export async function start({ owner, id, ai, key, model, origin, fresh }) {
  const games = (await db()).collection('games');
  const game = await games.findOne({ _id: id, owner }, { projection: { status: 1, outline: 1 } });
  if (!game) throw Object.assign(new Error('That game isn’t in your library.'), { status: 404 });
  const now = Date.now();
  const set = {
    'job.ai': ai, 'job.model': model, 'job.key': key ? seal(key) : null, 'job.stop': false, 'job.origin': origin, 'job.kickedAt': now,
    error: null, errorKind: '', updatedAt: now,
  };
  if (!BUILDING.includes(game.status) || fresh) Object.assign(set, { status: 'planning', stage: 'Carrying on', thinking: '' });
  if (fresh) {
    Object.assign(set, {
      outline: null, plan: [], sections: {}, done: {}, draftLessons: null, board: null, draftBoard: null, noBoard: false,
      lessons: {}, lessonDraft: null, stage: 'Starting over', progress: 0.16, study: { read: {}, quiz: {}, play: {} },
      'job.tries': {}, 'job.call': null,
    });
  }
  await games.updateOne({ _id: id, owner }, { $set: set });
  await kick(id, origin);
}

// Pauses a build. A running step notices within a second or two.
export async function stop({ owner, id }) {
  const games = (await db()).collection('games');
  const now = Date.now();
  const running = await games.updateOne(
    { _id: id, owner, status: { $in: BUILDING }, 'job.leaseUntil': { $gt: now } },
    { $set: { 'job.stop': true } },
  );
  if (running.matchedCount) return;
  await games.updateOne(
    { _id: id, owner, status: { $in: BUILDING } },
    { $set: { status: 'paused', stage: 'Paused', current: null, thinking: '', updatedAt: now }, $unset: { 'job.key': '', 'job.call': '' } },
  );
}

// The page saw a build go quiet: start its next step if none is running
export async function nudge({ owner, id, origin }) {
  const now = Date.now();
  const game = await (await db()).collection('games').findOne(
    { _id: id, owner, status: { $in: BUILDING }, 'job.ai': { $exists: true } },
    { projection: { job: 1 } },
  );
  if (!game || (game.job.leaseUntil && game.job.leaseUntil > now) || now - (game.job.kickedAt || 0) < 15000) return false;
  await kick(id, origin);
  return true;
}

// Restarts builds whose chain broke, and calls off any that haven't moved in hours
export async function sweep(origin) {
  const games = (await db()).collection('games');
  const now = Date.now();
  const gone = await games.updateMany(
    { status: { $in: BUILDING }, 'job.ai': { $exists: true }, 'job.beat': { $lt: now - GIVE_UP_MS }, $or: [{ 'job.leaseUntil': null }, { 'job.leaseUntil': { $lt: now } }] },
    { $set: { status: 'error', error: 'The build stalled. Try again.', errorKind: '', current: null, thinking: '', updatedAt: now }, $unset: { 'job.key': '', 'job.call': '' } },
  );
  const stuck = await games.find(
    { status: { $in: BUILDING }, 'job.ai': { $exists: true }, $or: [{ 'job.leaseUntil': null }, { 'job.leaseUntil': { $lt: now } }], 'job.kickedAt': { $lt: now - 60000 } },
    { projection: { _id: 1, 'job.origin': 1 }, limit: 20 },
  ).toArray();
  for (const g of stuck) await kick(g._id, (g.job && g.job.origin) || origin);
  return { restarted: stuck.length, calledOff: gone.modifiedCount };
}
