// Talks to Tabletop Tutor's server. `run` asks a question of /api/tutor: each
// call streams the AI's reply in pieces; when the server stops a reply to stay
// inside its time limit, this sends the text so far back and the AI carries on,
// so callers just see one long stream. `call` is everything else: the library
// and builds, under /api/tutor/.
import { AIS, currentAi, keyFor } from './ai';

const PASS_KEY = 'tabletop-tutor:passcode';

export class NeedsPasscode extends Error {}
export class NeedsSetup extends Error {}
// The chosen AI needs the visitor's own API key, and it's missing or was rejected
export class NeedsKey extends Error {}
export class Declined extends Error {}

export function savedPasscode() {
  try { return localStorage.getItem(PASS_KEY) || ''; } catch { return ''; }
}

export function savePasscode(code) {
  try { localStorage.setItem(PASS_KEY, code); } catch {}
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Which AI to use goes in the headers: the passcode for Jared's Claude, or the
// visitor's own key. Throws NeedsKey if that key is missing, unless `lenient`
// (a build's start lets the server say so, on the game).
export function aiHeaders(lenient) {
  const ai = currentAi();
  if (ai === 'jared') return { 'x-tutor-ai': ai, 'x-tutor-passcode': savedPasscode() };
  const key = keyFor(ai);
  if (!key && !lenient) throw new NeedsKey(`Add your ${AIS[ai].company} API key to use ${AIS[ai].label}.`);
  return { 'x-tutor-ai': ai, 'x-tutor-key': key };
}

// One request to the library or builds. Resolves to the JSON reply, or throws.
export async function call(method, path, body, { headers, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api/tutor/${path}`, {
      method,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
      credentials: 'same-origin',
    });
  } catch (err) {
    if (signal && signal.aborted) throw err;
    throw Object.assign(new Error('Couldn’t reach the server. Check your connection.'), { retry: true });
  }
  let info = {};
  try { info = await res.json(); } catch {}
  if (res.ok) return info;
  const message = info.message || `The server answered ${res.status}.`;
  if (info.error === 'setup') throw new NeedsSetup(message);
  if (res.status === 404) throw Object.assign(new Error(message), { missing: true });
  throw Object.assign(new Error(message), { status: res.status, retry: res.status >= 500 || res.status === 429 });
}

// call(), tried again a few times when the connection drops (say the phone slept)
export async function callHard(method, path, body, opts = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call(method, path, body, opts);
    } catch (err) {
      if (!err.retry || attempt >= 4 || (opts.signal && opts.signal.aborted)) throw err;
      await whenAwake();
      await sleep(1000 * (attempt + 1));
    }
  }
}

// Resolves once the page is visible again
export function whenAwake() {
  if (typeof document === 'undefined' || !document.hidden) return Promise.resolve();
  return new Promise(resolve => {
    const on = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', on); resolve(); } };
    document.addEventListener('visibilitychange', on);
  });
}

// One request. Resolves to 'done', 'cut' or 'max', or throws.
async function once(payload, { onText, onThink, signal }) {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...aiHeaders() },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok) {
    let info = {};
    try { info = await res.json(); } catch {}
    if (res.status === 401) throw new NeedsPasscode(info.message || 'This needs the passcode.');
    if (res.status === 503 && info.error === 'setup') throw new NeedsSetup(info.message);
    if (info.error === 'key') throw new NeedsKey(info.message);
    if (res.status === 413) throw Object.assign(new Error('That was too big to send in one go.'), { retry: false });
    throw Object.assign(new Error(info.message || `The server answered ${res.status}.`), { retry: res.status >= 500 });
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let end = 'cut';
  const handle = line => {
    if (!line.trim()) return;
    const ev = JSON.parse(line);
    if (ev.type === 'text') onText(ev.text);
    else if (ev.type === 'think') onThink && onThink(ev.text);
    else if (ev.type === 'cut') end = 'cut';
    else if (ev.type === 'done') {
      if (ev.stop === 'refusal') throw new Declined(`${AIS[currentAi()].name} declined to answer that.`);
      end = ev.stop === 'max_tokens' ? 'max' : 'done';
    } else if (ev.type === 'error') {
      if (ev.kind === 'key') throw new NeedsKey(ev.message);
      throw Object.assign(new Error(ev.message), { retry: ev.retry });
    }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      handle(buf.slice(0, nl));
      buf = buf.slice(nl + 1);
    }
  }
  handle(buf);
  // A stream that ends without saying why was cut off by the host; carry on from it
  return end;
}

// Runs a task to completion, continuing it across as many requests as it takes
export async function run(task, payload, { onText, onThink, signal } = {}) {
  let text = '';
  let failures = 0;
  let quick = false;
  for (let round = 0; round < 12; round++) {
    const before = text.length;
    try {
      const end = await once(
        { task, ...payload, ...(text ? { partial: text } : {}), ...(quick ? { quick } : {}) },
        { onText: t => { text += t; onText && onText(t, text); }, onThink, signal },
      );
      if (end === 'done') return text;
      failures = text.length > before ? 0 : failures + 1;
      // Cut off while still thinking: ask for less thinking next time
      if (text.length === before) quick = true;
    } catch (err) {
      if (signal && signal.aborted) throw err;
      if (err instanceof NeedsPasscode || err instanceof NeedsSetup || err instanceof NeedsKey || err instanceof Declined || err.retry === false) throw err;
      failures++;
      if (failures > 3) throw err;
      await sleep(1500 * failures);
    }
    if (failures > 3) throw new Error(`${AIS[currentAi()].name} kept stopping before it got anywhere. Try again in a minute.`);
  }
  throw new Error('That reply ran too long.');
}
