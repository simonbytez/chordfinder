// Each device's library on the server: its games, their rulebooks and pictures,
// the Ask chats and the notes. Everything is looked up by owner, the device id.
import { randomBytes } from 'crypto';
import { db } from './store';
import { BUILDING } from '../lib/plan';

const MAX_GAMES = 300;
const MAX_TEXT = 1500000;      // characters of rulebook
const MAX_IMAGE = 3500000;     // base64 characters of one picture
const MAX_SCANS = 400;
const MAX_PAGES = 30;
const MAX_FIGURES = 60;

export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const size = v => JSON.stringify(v ?? null).length;

export function newId() {
  return randomBytes(9).toString('base64url');
}

// A game as the page sees it: no owner, no build state beyond whether one started
export function shape(g) {
  const { _id, owner, job, ...rest } = g;
  return { ...rest, id: _id, started: !!(job && job.ai) };
}

async function cols() {
  const d = await db();
  return { games: d.collection('games'), rules: d.collection('rules'), art: d.collection('art'), chats: d.collection('chats'), notes: d.collection('notes') };
}

async function owned(owner, id, projection = { _id: 1 }) {
  const { games } = await cols();
  const g = typeof id === 'string' ? await games.findOne({ _id: id, owner }, { projection }) : null;
  if (!g) fail(404, 'That game isn’t in your library.');
  return g;
}

const SUMMARY = {
  title: 1, tagline: 1, emoji: 1, color: 1, players: 1, playTime: 1, pitch: 1, status: 1, stage: 1, progress: 1,
  error: 1, errorKind: 1, plan: 1, study: 1, createdAt: 1, updatedAt: 1, 'job.ai': 1,
};

export async function listGames(owner) {
  const { games } = await cols();
  const list = await games.find({ owner }, { projection: SUMMARY, sort: { updatedAt: -1 }, limit: MAX_GAMES }).toArray();
  return list.map(shape);
}

// The whole game, or { unchanged: true } if it hasn't changed since `since`
export async function getGame(owner, id, since) {
  const { games } = await cols();
  if (since) {
    const head = await owned(owner, id, { updatedAt: 1 });
    if ((head.updatedAt || 0) <= since) return { unchanged: true };
  }
  const g = await games.findOne({ _id: id, owner });
  if (!g) fail(404, 'That game isn’t in your library.');
  return shape(g);
}

function blankGame(owner, title) {
  const now = Date.now();
  return {
    _id: newId(), owner, createdAt: now, updatedAt: now,
    title: str(title, 120) || 'New game', tagline: '', emoji: '', color: '',
    status: 'reading', stage: 'Opening the rules', progress: 0.01,
    sources: [], outline: null, plan: [], sections: {}, done: {}, figures: [], board: null, lessons: {},
    study: { read: {}, quiz: {} },
  };
}

async function roomFor(owner) {
  const { games } = await cols();
  if (await games.countDocuments({ owner }) >= MAX_GAMES) fail(400, 'Your library is full. Delete a game to make room.');
}

// A new game, from pasted rules or ready for its files' text and pictures
export async function createGame(owner, { title, text }) {
  await roomFor(owner);
  const { games, rules } = await cols();
  const game = blankGame(owner, title);
  if (text != null) {
    const pasted = str(text, MAX_TEXT).trim();
    if (pasted.length < 200) fail(400, 'Paste a bit more of the rules first.');
    await rules.insertOne({ _id: game._id, owner, text: `[Source: Pasted rules]\n${pasted}` });
    game.sources = [{ name: 'Pasted rules', kind: 'text', pages: 1, scanned: 0 }];
    game.stage = 'Starting';
  }
  await games.insertOne(game);
  return shape(game);
}

// The text of each file, page by page (blank for pages still to be transcribed)
export async function saveSources(owner, id, { sources }) {
  await owned(owner, id);
  if (!Array.isArray(sources) || !sources.length || sources.length > 30) fail(400, 'Send the rulebook’s files.');
  let total = 0;
  const clean = sources.map(s => {
    const texts = (Array.isArray(s.texts) ? s.texts : []).slice(0, 2000).map(t => str(t, MAX_TEXT));
    total += texts.reduce((n, t) => n + t.length, 0);
    return { name: str(s.name, 200) || 'Rulebook', kind: ['pdf', 'image', 'text'].includes(s.kind) ? s.kind : 'text', pages: texts.length, scanned: int(s.scanned, 0, 2000) || 0, texts };
  });
  if (total > MAX_TEXT) fail(400, 'That rulebook is longer than this tool takes.');
  const { games, rules } = await cols();
  await rules.updateOne({ _id: id }, { $set: { owner, sources: clean }, $unset: { text: '' } }, { upsert: true });
  await games.updateOne({ _id: id, owner }, { $set: { sources: clean.map(({ texts, ...rest }) => rest), updatedAt: Date.now() } });
}

// One page picture: a scan to transcribe, or a page to look through for figures
export async function savePage(owner, id, p) {
  await owned(owner, id);
  const kind = p.kind === 'scan' ? 'scan' : p.kind === 'page' ? 'page' : null;
  const order = int(p.order, 0, 5000);
  const page = int(p.page, 1, 5000);
  if (!kind || order == null || !page) fail(400, 'That page is missing its details.');
  if (!/^image\/(jpeg|png|webp)$/.test(p.mediaType) || typeof p.data !== 'string' || p.data.length > MAX_IMAGE || !p.data.length) fail(400, 'That picture is missing or too big.');
  const { art } = await cols();
  const count = await art.countDocuments({ game: id, kind });
  if (count >= (kind === 'scan' ? MAX_SCANS : MAX_PAGES)) fail(400, 'That’s more pages than this tool takes.');
  const doc = {
    game: id, owner, kind, order, page, mediaType: p.mediaType, data: Buffer.from(p.data, 'base64'),
    // A scan knows its file by number, for putting the text back; a page by name
    source: kind === 'scan' ? (int(p.source, 0, 30) ?? 0) : str(p.source, 200), name: str(p.name, 200),
  };
  await art.updateOne({ _id: `${id}:${kind}:${order}` }, { $set: doc }, { upsert: true });
}

export async function patchGame(owner, id, body) {
  const { games } = await cols();
  await owned(owner, id);
  const now = Date.now();
  if (isObj(body.study)) {
    if (size(body.study) > 300000) fail(400, 'That’s too much to save.');
    await games.updateOne({ _id: id, owner }, { $set: { study: body.study, updatedAt: now } });
  }
  // The page couldn't read or upload the rules
  if (typeof body.failed === 'string') {
    await games.updateOne({ _id: id, owner, status: 'reading', 'job.ai': { $exists: false } },
      { $set: { status: 'error', error: str(body.failed, 500), errorKind: 'upload', updatedAt: now } });
  }
}

// A build that couldn't start (no key, wrong passcode) says why on the game itself
export async function markProblem(owner, id, message, kind) {
  const { games } = await cols();
  await owned(owner, id);
  await games.updateOne(
    { _id: id, owner, $or: [{ 'job.leaseUntil': null }, { 'job.leaseUntil': { $lt: Date.now() } }] },
    { $set: { status: 'error', error: message, errorKind: kind, current: null, thinking: '', updatedAt: Date.now() }, $unset: { 'job.key': '' } },
  );
}

export async function deleteGame(owner, id) {
  await owned(owner, id);
  const { games, rules, art, chats, notes } = await cols();
  await Promise.all([
    games.deleteOne({ _id: id, owner }), rules.deleteOne({ _id: id, owner }), art.deleteMany({ game: id, owner }),
    chats.deleteOne({ _id: id, owner }), notes.deleteMany({ gameId: id, owner }),
  ]);
}

export async function rulesText(owner, id) {
  const { rules } = await cols();
  const r = typeof id === 'string' ? await rules.findOne({ _id: id, owner }, { projection: { text: 1 } }) : null;
  return (r && r.text) || null;
}

// The figures cut from the rulebook, as { id: base64 JPEG }
export async function getArt(owner, id) {
  await owned(owner, id);
  const { art } = await cols();
  const out = {};
  for (const f of await art.find({ game: id, owner, kind: 'figure' }, { sort: { order: 1 } }).toArray()) out[f.meta.id] = f.data.toString('base64');
  return out;
}

// A figure from a backup
export async function addFigure(owner, id, f) {
  await owned(owner, id);
  const figId = /^fig-\d{1,3}$/.test(f.id) ? f.id : null;
  if (!figId || typeof f.data !== 'string' || !f.data.length || f.data.length > MAX_IMAGE) fail(400, 'That picture is missing or too big.');
  const { art } = await cols();
  if (await art.countDocuments({ game: id, kind: 'figure' }) >= MAX_FIGURES) return;
  const meta = {
    id: figId, kind: str(f.kind, 20) || 'other', name: str(f.name, 80), caption: str(f.caption, 200),
    page: int(f.page, 0, 5000) || 0, source: str(f.source, 200), whole: !!f.whole, w: int(f.w, 1, 20000) || 1, h: int(f.h, 1, 20000) || 1,
  };
  await art.updateOne({ _id: `${id}:${figId}` },
    { $set: { game: id, owner, kind: 'figure', order: Number(figId.slice(4)), meta, data: Buffer.from(f.data, 'base64') } }, { upsert: true });
}

export async function getChat(owner, id) {
  await owned(owner, id);
  const { chats } = await cols();
  const c = await chats.findOne({ _id: id, owner });
  return (c && c.messages) || [];
}

export async function putChat(owner, id, messages) {
  await owned(owner, id);
  if (!Array.isArray(messages) || messages.length > 400 || size(messages) > 3000000) fail(400, 'That chat is too long to save.');
  const { chats } = await cols();
  await chats.updateOne({ _id: id }, { $set: { owner, messages } }, { upsert: true });
}

export async function listNotes(owner, gameId) {
  const { notes } = await cols();
  const list = await notes.find({ owner, gameId }).toArray();
  return list.map(({ _id, owner: o, ...n }) => ({ ...n, id: _id }));
}

export async function putNote(owner, noteId, note) {
  if (!isObj(note) || typeof noteId !== 'string' || noteId.length > 40) fail(400, 'That note is missing.');
  await owned(owner, note.gameId);
  if (size(note) > 200000) fail(400, 'That note is too long to save.');
  const { notes } = await cols();
  const { id, ...rest } = note;
  const existing = await notes.findOne({ _id: noteId }, { projection: { owner: 1 } });
  if (existing && existing.owner !== owner) fail(404, 'That note isn’t yours.');
  await notes.updateOne({ _id: noteId }, { $set: { ...rest, owner } }, { upsert: true });
}

export async function deleteNote(owner, noteId) {
  const { notes } = await cols();
  await notes.deleteOne({ _id: noteId, owner });
}

// A whole game for a backup file: details, rulebook, pictures, chat and notes
export async function exportGame(owner, id) {
  const { games, chats, art } = await cols();
  const g = await games.findOne({ _id: id, owner });
  if (!g) fail(404, 'That game isn’t in your library.');
  const { started, ...game } = shape(g);
  const chat = await chats.findOne({ _id: id, owner });
  const figures = await art.find({ game: id, owner, kind: 'figure' }, { sort: { order: 1 } }).toArray();
  return {
    game,
    rules: (await rulesText(owner, id)) || '',
    chat: (chat && chat.messages) || [],
    notes: await listNotes(owner, id),
    art: figures.map(f => ({ ...f.meta, data: f.data.toString('base64') })),
  };
}

// A game from a backup file, or moved over from this browser's old storage.
// Its pictures follow one at a time (addFigure). Returns the game's id here.
export async function importGame(owner, { game, rules: text, chat, notes: list }) {
  if (!isObj(game) || typeof game.id !== 'string') fail(400, 'That backup has a game this can’t read.');
  const { games, rules, chats, notes } = await cols();
  const { id: oldId, owner: o, job, started, _id, ...fields } = game;
  // The same game again replaces itself; anyone else's id gets a new one
  const clash = await games.findOne({ _id: oldId }, { projection: { owner: 1 } });
  const mine = clash && clash.owner === owner;
  if (!mine) await roomFor(owner);
  const id = /^[A-Za-z0-9_-]{6,40}$/.test(oldId) && (!clash || mine) ? oldId : newId();
  const now = Date.now();
  const doc = {
    ...fields, _id: id, owner, updatedAt: fields.updatedAt || now, createdAt: fields.createdAt || now,
    // An unfinished build carries on from here only when asked
    ...(BUILDING.includes(fields.status) ? { status: 'paused', stage: 'Paused' } : {}),
  };
  try {
    await games.replaceOne({ _id: id }, doc, { upsert: true });
  } catch {
    fail(400, 'That backup has a game this can’t read.');
  }
  if (typeof text === 'string' && text) await rules.replaceOne({ _id: id }, { owner, text: str(text, MAX_TEXT) }, { upsert: true });
  if (Array.isArray(chat)) await chats.replaceOne({ _id: id }, { owner, messages: chat.slice(-400) }, { upsert: true });
  for (const n of Array.isArray(list) ? list.slice(0, 500) : []) {
    if (!isObj(n) || typeof n.id !== 'string') continue;
    const { id: noteId, ...rest } = n;
    const taken = await notes.findOne({ _id: noteId }, { projection: { owner: 1 } });
    await notes.replaceOne({ _id: taken && taken.owner !== owner ? newId() : noteId }, { ...rest, gameId: id, owner }, { upsert: true });
  }
  return id;
}
