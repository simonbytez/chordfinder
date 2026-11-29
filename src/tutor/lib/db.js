// Tabletop Tutor's library lives on the server (MongoDB), and belongs to this
// device: an anonymous id the server keeps in a cookie. This is the page's way
// in. Games that were kept in this browser before move over the first time the
// page opens (moveOldLibrary).
import { call, callHard } from './api';
import { readOldLibrary } from './localdb';

export const BACKUP_APP = 'tabletop-tutor';
const MOVED = 'tabletop-tutor:moved-to-server';
const g = id => `games/${encodeURIComponent(id)}`;

export async function listGames() {
  return (await call('GET', 'games')).games;
}

// The game, or null if it hasn't changed since `since`. Throws { missing } if it's gone.
export async function getGame(id, since) {
  const r = await call('GET', `${g(id)}${since ? `?since=${since}` : ''}`);
  return r.unchanged ? null : r.game;
}

export async function createGame({ title, text }) {
  return (await callHard('POST', 'games', { title, ...(text ? { text } : {}) })).game;
}

export async function saveStudy(id, study) {
  await callHard('PATCH', g(id), { study });
}

// The page couldn't read or upload the rules
export async function markFailed(id, message) {
  await callHard('PATCH', g(id), { failed: message });
}

export async function deleteGame(id) {
  await call('DELETE', g(id));
}

export async function uploadSources(id, sources, signal) {
  await callHard('POST', `${g(id)}/sources`, { sources }, { signal });
}

export async function uploadPage(id, page, signal) {
  await callHard('POST', `${g(id)}/page`, page, { signal });
}

// Starts the build on the server (or carries it on). Problems are recorded on the game.
export async function startBuild(id, { fresh, headers }) {
  await callHard('POST', `${g(id)}/start`, { fresh: !!fresh }, { headers });
}

export async function stopBuild(id) {
  await callHard('POST', `${g(id)}/stop`, {});
}

export async function nudge(id) {
  await call('POST', `${g(id)}/nudge`, {});
}

// The figures cut from the rulebook, as { id: data URL }
export async function getArt(id) {
  const { art } = await call('GET', `${g(id)}/art`);
  const map = {};
  for (const [fig, data] of Object.entries(art || {})) map[fig] = `data:image/jpeg;base64,${data}`;
  return map;
}

export async function getChat(id) {
  return (await call('GET', `${g(id)}/chat`)).messages;
}

export async function putChat(id, messages) {
  await callHard('PUT', `${g(id)}/chat`, { messages });
}

export async function notesFor(id) {
  return (await call('GET', `${g(id)}/notes`)).notes;
}

export async function putNote(note) {
  await callHard('PUT', `notes/${encodeURIComponent(note.id)}`, { note });
}

export async function removeNote(noteId) {
  await callHard('DELETE', `notes/${encodeURIComponent(noteId)}`);
}

// A backup holds whole games: details, rulebook, pictures, chat and notes
export async function exportGames(ids) {
  const list = ids || (await listGames()).map(x => x.id);
  const games = [];
  for (const id of list) games.push(await call('GET', `${g(id)}/export`));
  return { app: BACKUP_APP, version: 1, exportedAt: new Date().toISOString(), games };
}

// Adds the games in a backup to this device's library. Returns how many.
export async function importGames(data, onProgress) {
  if (!data || !Array.isArray(data.games) || (data.app && data.app !== BACKUP_APP)) throw new Error("That file isn't a Tabletop Tutor backup.");
  let count = 0;
  for (const { game, rules, chat, notes, art } of data.games) {
    if (!game || !game.id) continue;
    const { id } = await callHard('POST', 'import', { game, rules, chat, notes });
    for (const f of art || []) await callHard('POST', `${g(id)}/figure`, f).catch(() => {});
    count++;
    if (onProgress) onProgress(count, data.games.length);
  }
  return count;
}

// Moves the games this browser kept before the library moved to the server, once.
// Returns how many moved. The old copies stay where they were, untouched.
export async function moveOldLibrary() {
  try { if (localStorage.getItem(MOVED)) return 0; } catch { return 0; }
  const data = await readOldLibrary();
  const n = data.games.length ? await importGames({ app: BACKUP_APP, ...data }) : 0;
  try { localStorage.setItem(MOVED, new Date().toISOString()); } catch {}
  return n;
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function downloadFile(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function slug(s) {
  return String(s || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'game';
}
