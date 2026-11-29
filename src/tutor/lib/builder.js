// Starts tutorials and follows them as they build. The build itself runs on
// the server (src/tutor/server/build.js), so it carries on with the phone
// asleep or the tab closed. This page only reads the rulebook, which needs a
// browser, uploads what it found, and then watches the game fill in by asking
// the server for it every second or so while it builds.
import * as db from './db';
import { aiHeaders } from './api';
import { extract } from './extract';
import { BUILDING } from './plan';
import { toast } from '../components/ui';

const local = new Map();          // id -> { game, ctrl } while this page reads and uploads a game's rules
const cache = new Map();          // id -> the latest copy of each game
const watchers = new Map();       // id -> Set of callbacks
const pollers = new Map();        // id -> { timer, busy, changedAt, nudgedAt }
const pendingStudy = new Map();   // id -> study progress on its way to the server
const libraryFns = new Set();     // the library's callbacks
let libraryList = null;
let libraryTimer = null;

const FAST = 1200;       // while a game builds
const SLOW = 30000;      // once it's done
const HIDDEN = 15000;    // while the page can't be seen
const QUIET = 60000;     // a build that hasn't changed in this long may need a nudge

export function liveGame(id) {
  return local.get(id)?.game || cache.get(id) || null;
}

// Follows one game; `fn` gets each new copy, or false if it's not in the library
export function subscribe(id, fn) {
  if (!watchers.has(id)) watchers.set(id, new Set());
  watchers.get(id).add(fn);
  const known = liveGame(id);
  if (known) fn(known);
  if (!pollers.has(id)) {
    pollers.set(id, { timer: 0, busy: false, changedAt: Date.now(), nudgedAt: 0, first: true });
    poll(id);
  }
  return () => {
    const set = watchers.get(id);
    set.delete(fn);
    if (!set.size) {
      watchers.delete(id);
      clearTimeout(pollers.get(id)?.timer);
      pollers.delete(id);
    }
  };
}

// Follows the whole library; `fn(list, error)` gets each new list
export function watchLibrary(fn) {
  libraryFns.add(fn);
  if (libraryList) fn(mergedLibrary());
  if (libraryFns.size === 1) pollLibrary();
  return () => {
    libraryFns.delete(fn);
    if (!libraryFns.size) { clearTimeout(libraryTimer); libraryTimer = null; }
  };
}

export function refreshLibrary() {
  if (libraryFns.size) pollLibrary();
}

function deliver(id, game) {
  (watchers.get(id) || []).forEach(fn => fn(game));
}

// Batches updates to one per animation frame, however fast they come
let queued = new Map();
let frame = 0;
function notify(game) {
  queued.set(game.id, game);
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const games = queued;
    queued = new Map();
    games.forEach((g, id) => deliver(id, g));
    if (libraryFns.size) emitLibrary();
  });
}

function put(game) {
  const study = pendingStudy.get(game.id);
  const next = study ? { ...game, study } : game;
  cache.set(game.id, next);
  notify(next);
}

function poll(id) {
  const p = pollers.get(id);
  if (!p || p.busy) return;
  clearTimeout(p.timer);
  p.busy = true;
  const since = cache.get(id)?.updatedAt || 0;
  db.getGame(id, local.has(id) ? 0 : since)
    .then(game => {
      if (game) {
        p.changedAt = Date.now();
        // While this page reads the rules, its own copy says more than the server's
        if (!local.has(id)) put(game);
      }
      maybeNudge(id, p);
    })
    .catch(err => {
      if (err.missing) { cache.delete(id); deliver(id, false); }
    })
    .finally(() => {
      p.busy = false;
      p.first = false;
      schedule(id);
    });
}

function schedule(id) {
  const p = pollers.get(id);
  if (!p) return;
  const g = cache.get(id);
  const active = !g || BUILDING.includes(g.status) || local.has(id);
  p.timer = setTimeout(() => poll(id), document.hidden ? HIDDEN : active ? FAST : SLOW);
}

// A build whose steps stopped calling each other gets started again. The server
// only does it if no step is running, so asking is harmless.
function maybeNudge(id, p) {
  const g = cache.get(id);
  if (!g || !BUILDING.includes(g.status) || !g.started || local.has(id)) return;
  const now = Date.now();
  if ((p.first || now - p.changedAt > QUIET) && now - p.nudgedAt > 30000) {
    p.nudgedAt = now;
    db.nudge(id).catch(() => {});
  }
}

async function pollLibrary() {
  clearTimeout(libraryTimer);
  try {
    libraryList = await db.listGames();
    emitLibrary();
  } catch (err) {
    libraryFns.forEach(fn => fn(libraryList ? mergedLibrary() : null, err));
  }
  if (!libraryFns.size) return;
  const active = local.size > 0 || (libraryList || []).some(g => BUILDING.includes(g.status));
  libraryTimer = setTimeout(pollLibrary, document.hidden ? HIDDEN : active ? 3000 : SLOW);
}

function mergedLibrary() {
  const list = (libraryList || []).map(g => {
    const mine = local.get(g.id)?.game;
    const full = cache.get(g.id);
    return settle(mine || (full && (full.updatedAt || 0) >= (g.updatedAt || 0) ? full : g));
  });
  for (const [id, e] of local) if (!list.some(g => g.id === id)) list.push(e.game);
  return list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function emitLibrary() {
  const list = mergedLibrary();
  libraryFns.forEach(fn => fn(list));
}

// Coming back to the page (say the phone woke up): catch up straight away
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    pollers.forEach((p, id) => poll(id));
    if (libraryFns.size) pollLibrary();
  });
}

function nameFromFiles(files) {
  const f = files && files[0];
  const name = f ? f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/\b(rules?|rulebook|manual|en|eng)\b/gi, '').replace(/\s+/g, ' ').trim() : '';
  return name ? name.replace(/\b[a-z]/g, c => c.toUpperCase()) : 'New game';
}

// Keeps the screen on while this page reads the rules, where that's possible
async function wakeLock() {
  try { return await navigator.wakeLock?.request('screen'); } catch { return null; }
}

// Starts a tutorial from files or pasted text. Returns the new game's id.
export async function startNew({ files = [], text = '', name = '' }) {
  const game = await db.createGame({ title: name || nameFromFiles(files), text });
  cache.set(game.id, game);
  if (text) {
    await begin(game.id);
    return game.id;
  }
  const entry = { game, ctrl: new AbortController() };
  local.set(game.id, entry);
  notify(game);
  readRules(entry, files);
  return game.id;
}

// Reads the files here and uploads what's in them, then hands the build to the server
async function readRules(entry, files) {
  const { id } = entry.game;
  const { signal } = entry.ctrl;
  const set = patch => { entry.game = { ...entry.game, ...patch }; notify(entry.game); };
  const lock = await wakeLock();
  try {
    set({ status: 'reading', stage: 'Opening the rules', progress: 0.01 });
    const { sources, scans, pictures } = await extract(files, { report: (stage, frac) => set({ stage, progress: 0.01 + 0.06 * frac }), signal });
    const total = scans.length + pictures.length + 1;
    let sent = 0;
    const tick = stage => set({ stage, progress: 0.07 + 0.04 * (++sent / total) });
    set({ stage: 'Saving the rules' });
    await db.uploadSources(id, sources, signal);
    tick('Saving the rules');
    for (let i = 0; i < scans.length; i++) {
      const s = scans[i];
      await db.uploadPage(id, { kind: 'scan', order: i, page: s.page, source: s.source, name: s.name, mediaType: s.mediaType, data: s.data }, signal);
      tick(`Saving the scanned pages: ${i + 1} of ${scans.length}`);
    }
    for (let i = 0; i < pictures.length; i++) {
      const p = pictures[i];
      await db.uploadPage(id, { kind: 'page', order: i, page: p.page, source: p.source, name: p.source, mediaType: 'image/jpeg', data: p.data }, signal);
      tick(`Saving the rulebook’s pictures: ${i + 1} of ${pictures.length}`);
    }
    local.delete(id);
    await begin(id);
  } catch (err) {
    local.delete(id);
    if (signal.aborted) await db.stopBuild(id).catch(() => {});
    else await db.markFailed(id, err.message || 'The rules couldn’t be read.').catch(() => {});
    refresh(id);
  } finally {
    if (lock) lock.release().catch(() => {});
  }
}

// Hands a game to the server to build. Any problem (no key, the passcode) is
// recorded on the game, where its page shows what to do.
async function begin(id, fresh) {
  try {
    await db.startBuild(id, { fresh, headers: aiHeaders(true) });
  } catch (err) {
    if (!(err.status >= 400 && err.status < 500)) toast(err.message, 'error');
  }
  refresh(id);
}

function refresh(id) {
  if (pollers.has(id)) poll(id);
  else db.getGame(id).then(g => g && put(g)).catch(() => {});
  refreshLibrary();
}

export function resume(id) {
  return begin(id);
}

// Starts the outline and lessons over from the saved rulebook
export function rebuild(id) {
  return begin(id, true);
}

export async function stop(id) {
  const entry = local.get(id);
  if (entry) { entry.ctrl.abort(); return; }
  const g = cache.get(id);
  if (g && BUILDING.includes(g.status)) put({ ...g, stage: 'Pausing…' });
  await db.stopBuild(id).catch(err => toast(err.message, 'error'));
  refresh(id);
}

// Changes a game's study progress (the only part of a game the page changes)
export async function patchGame(id, change) {
  const current = liveGame(id);
  if (!current) return null;
  const next = change(current);
  pendingStudy.set(id, next.study);
  const entry = local.get(id);
  if (entry) entry.game = next;
  put(next);
  try {
    await db.saveStudy(id, next.study);
  } catch (err) {
    toast(`Couldn’t save your progress: ${err.message}`, 'error');
  } finally {
    if (pendingStudy.get(id) === next.study) pendingStudy.delete(id);
  }
  return next;
}

// A game whose rules never finished uploading (the tab closed while reading them)
export function settle(game) {
  if (game && game.status === 'reading' && !game.started && !local.has(game.id) && Date.now() - (game.updatedAt || 0) > 120000) {
    return { ...game, status: 'error', errorKind: 'upload', error: 'The rules didn’t finish uploading. Delete this game and add the rules again.' };
  }
  return game;
}
