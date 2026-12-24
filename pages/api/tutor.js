// Tabletop Tutor's Ask: answers a question about one of this device's games
// from its saved rulebook, streaming the reply back as newline-delimited JSON:
//   {"type":"think","text":...}  a slice of the AI's thinking summary
//   {"type":"text","text":...}   a slice of the reply
//   {"type":"cut"}               the time budget ran out; ask again with `partial`
//   {"type":"done","stop":...}   finished
//   {"type":"error","message":...,"retry":bool,"kind"?:"key"}
// The x-tutor-* headers pick the AI (see src/tutor/server/ai.js). A visitor's
// own key is used for this one request and never stored or logged.
// Tutorials themselves are built on the server: see app/api/tutor/[...path].
import { access, buildRequest, stream, describe, BUDGET_MS } from '../../src/tutor/server/ai';
import { rulesText } from '../../src/tutor/server/library';
import { deviceFrom } from '../../src/tutor/server/device';

export const config = { api: { bodyParser: { sizeLimit: '1mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  const who = access(name => req.headers[name]);
  if (who.error) return res.status(who.status).json({ error: who.error, message: who.message });
  const { ai, key, model } = who;

  const body = req.body || {};
  if (body.task !== 'ask') return res.status(400).json({ error: 'bad-request', message: 'Unknown task.' });
  let rules;
  try {
    const owner = deviceFrom(req.headers.cookie);
    rules = owner ? await rulesText(owner, body.gameId) : null;
  } catch (err) {
    console.error('tutor ask:', err.message);
    return res.status(err.status || 500).json({ error: err.status === 503 ? 'setup' : 'failed', message: err.status ? err.message : 'Couldn’t open the rulebook.' });
  }
  if (!rules) return res.status(404).json({ error: 'missing', message: 'That game’s rulebook isn’t in your library.' });
  const request = buildRequest({ ...body, rules });
  if (typeof request === 'string') return res.status(400).json({ error: 'bad-request', message: request });

  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    // no-transform keeps compression from holding the stream back
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
  });
  const send = event => res.write(JSON.stringify(event) + '\n');

  const ctrl = new AbortController();
  let cut = false;
  const timer = setTimeout(() => { cut = true; ctrl.abort(); }, BUDGET_MS);
  res.on('close', () => { if (!res.writableEnded) ctrl.abort(); });
  try {
    const end = await stream({ ai, key, model, request, send, signal: ctrl.signal });
    send({ type: 'done', ...end });
  } catch (err) {
    if (cut) send({ type: 'cut' });
    else if (!ctrl.signal.aborted) {
      // With a visitor's key, only the status and message: nothing that could carry the key
      if (ai === 'jared') console.error('tutor:', err);
      else console.error(`tutor (${ai}):`, err.status || '', err.message);
      send({ type: 'error', ...describe(err, ai, model) });
    }
  } finally {
    clearTimeout(timer);
    res.end();
  }
}
