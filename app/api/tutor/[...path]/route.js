// Tabletop Tutor's library and builds. (Asking questions is /api/tutor, in pages/.)
//   GET    games                    this device's games, in brief
//   POST   games                    { title, text? } a new game, from pasted rules or for files to follow
//   GET    games/:id?since=ms       the whole game, or { unchanged: true }
//   PATCH  games/:id                { study } | { failed } (the page couldn't read the rules)
//   DELETE games/:id
//   POST   games/:id/sources        { sources: [{ name, kind, scanned, texts }] } the files' text
//   POST   games/:id/page           { kind: scan|page, order, page, source, name, mediaType, data } one page picture
//   POST   games/:id/start          { fresh? } builds it on the AI named in the x-tutor-* headers
//   POST   games/:id/stop           pauses the build
//   POST   games/:id/nudge          restarts a build that went quiet
//   GET    games/:id/art            the figures, { id: base64 }
//   POST   games/:id/figure         one figure, from a backup
//   GET|PUT games/:id/chat          the Ask conversation
//   GET    games/:id/notes
//   GET    games/:id/export         the whole game, for a backup file
//   PUT|DELETE notes/:id
//   POST   import                   { game, rules, chat, notes } a game from a backup
//   POST   work                     the next step of a build (from the server itself)
//   GET|POST sweep                  restarts builds that stalled (cron, Bearer CRON_SECRET)
import { after, connection } from 'next/server';
import { access, sameSecret } from '../../../../src/tutor/server/ai';
import { step, start, stop, nudge, sweep } from '../../../../src/tutor/server/build';
import { workerTokenOk } from '../../../../src/tutor/server/secret';
import { deviceFrom, newDevice, deviceCookie } from '../../../../src/tutor/server/device';
import * as lib from '../../../../src/tutor/server/library';

// Each build step stops itself before this (see build.js)
export const maxDuration = 60;

const ok = (body = { ok: true }, status = 200) => Response.json(body, { status });

async function body(req) {
  try { return await req.json(); } catch { return {}; }
}

async function route(req, path, owner, origin) {
  const method = req.method;
  const [first, id, sub] = path;

  if (first === 'games' && !id) {
    if (method === 'GET') return ok({ games: await lib.listGames(owner) });
    if (method === 'POST') {
      const b = await body(req);
      return ok({ game: await lib.createGame(owner, { title: b.title, text: b.text }) });
    }
  }
  if (first === 'games' && id && !sub) {
    if (method === 'GET') {
      const since = Number(new URL(req.url).searchParams.get('since')) || 0;
      const game = await lib.getGame(owner, id, since);
      return ok(game.unchanged ? game : { game });
    }
    if (method === 'PATCH') { await lib.patchGame(owner, id, await body(req)); return ok(); }
    if (method === 'DELETE') {
      await stop({ owner, id }).catch(() => {});
      await lib.deleteGame(owner, id);
      return ok();
    }
  }
  if (first === 'games' && id && sub) {
    if (sub === 'sources' && method === 'POST') { await lib.saveSources(owner, id, await body(req)); return ok(); }
    if (sub === 'page' && method === 'POST') { await lib.savePage(owner, id, await body(req)); return ok(); }
    if (sub === 'start' && method === 'POST') {
      const b = await body(req);
      const who = access(name => req.headers.get(name));
      if (who.error) {
        // Recorded on the game too, so its page says what's needed
        await lib.markProblem(owner, id, who.message, who.error);
        return ok({ error: who.error, message: who.message }, who.status);
      }
      await start({ owner, id, ai: who.ai, key: who.key, model: who.model, origin, fresh: !!b.fresh });
      return ok();
    }
    if (sub === 'stop' && method === 'POST') { await stop({ owner, id }); return ok(); }
    if (sub === 'nudge' && method === 'POST') return ok({ restarted: await nudge({ owner, id, origin }) });
    if (sub === 'art' && method === 'GET') return ok({ art: await lib.getArt(owner, id) });
    if (sub === 'figure' && method === 'POST') { await lib.addFigure(owner, id, await body(req)); return ok(); }
    if (sub === 'chat' && method === 'GET') return ok({ messages: await lib.getChat(owner, id) });
    if (sub === 'chat' && method === 'PUT') { await lib.putChat(owner, id, (await body(req)).messages); return ok(); }
    if (sub === 'notes' && method === 'GET') return ok({ notes: await lib.listNotes(owner, id) });
    if (sub === 'export' && method === 'GET') return ok(await lib.exportGame(owner, id));
  }
  if (first === 'notes' && id) {
    if (method === 'PUT') { await lib.putNote(owner, id, (await body(req)).note); return ok(); }
    if (method === 'DELETE') { await lib.deleteNote(owner, id); return ok(); }
  }
  if (first === 'import' && method === 'POST') return ok({ id: await lib.importGame(owner, await body(req)) });
  return ok({ error: 'missing', message: 'There’s nothing here.' }, 404);
}

async function handle(req, ctx) {
  await connection();
  const { path } = await ctx.params;
  const origin = new URL(req.url).origin;
  try {
    // The server's own calls: the next step of a build, and the sweep
    if (path[0] === 'work' && req.method === 'POST') {
      const { id } = await body(req);
      if (typeof id !== 'string' || !workerTokenOk(id, req.headers.get('x-tutor-worker'))) return ok({ error: 'denied' }, 401);
      after(() => step(id, origin).catch(err => console.error('tutor step:', err)));
      return ok({ ok: true }, 202);
    }
    if (path[0] === 'sweep' && (req.method === 'GET' || req.method === 'POST')) {
      const secret = process.env.CRON_SECRET;
      const given = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!secret || !sameSecret(given, secret)) return ok({ error: 'denied' }, 401);
      return ok(await sweep(origin));
    }

    let owner = deviceFrom(req.headers.get('cookie'));
    const fresh = !owner;
    if (fresh) owner = newDevice();
    const res = await route(req, path, owner, origin);
    if (fresh) res.headers.append('Set-Cookie', deviceCookie(owner));
    return res;
  } catch (err) {
    const status = err.status || 500;
    if (!err.status) console.error('tutor api:', err);
    const message = err.status ? err.message : 'Something went wrong on the server.';
    return ok({ error: err.setup || status === 503 ? 'setup' : status === 404 ? 'missing' : 'failed', message }, status);
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
