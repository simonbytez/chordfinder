// Tabletop Tutor's line to the AI. The page sends a task (plan an outline, find
// the rulebook's pictures, design the table, write a playable lesson or a
// section, answer a question, transcribe scanned pages) and this route
// builds the prompt, streams the AI's reply back as newline-delimited JSON:
//   {"type":"think","text":...}  a slice of the AI's thinking summary
//   {"type":"text","text":...}   a slice of the reply
//   {"type":"cut"}               the time budget ran out; ask again with `partial`
//   {"type":"done","stop":...}   finished
//   {"type":"error","message":...,"retry":bool,"kind"?:"key"}
//
// The x-tutor-ai header picks the AI:
//   jared   (the default) Claude on this server's ANTHROPIC_API_KEY. If
//           TUTOR_PASSCODE is set, requests must carry it in the
//           x-tutor-passcode header, so strangers can't spend the key.
//   claude  Claude on the visitor's own Anthropic key, sent in x-tutor-key.
//   openai  ChatGPT on the visitor's own OpenAI key, sent in x-tutor-key.
//           TUTOR_OPENAI_MODEL overrides the model.
// A visitor's key is used for that one request and never stored or logged.
import Anthropic from '@anthropic-ai/sdk';
import { createHash, timingSafeEqual } from 'crypto';
import {
  SYSTEM, rulebookBlock, outlinePrompt, OUTLINE_SCHEMA, sectionPrompt, askPrompt,
  TRANSCRIBE_SYSTEM, transcribePrompt, CONTINUE, FIGURES_SYSTEM, figuresPrompt, boardPrompt, lessonPrompt,
} from '../../src/tutor/server/prompts';

export const config = { api: { bodyParser: { sizeLimit: '4.5mb' } } };

const MODEL = 'claude-opus-5-5';
const OPENAI_MODEL = process.env.TUTOR_OPENAI_MODEL || 'gpt-6.2-astra';
const OPENAI_URL = 'https://api.openai.com/v1/responses';
// Each request stops itself before the hosting time limit (60s, see
// vercel.json) and the page continues it in a new request.
const BUDGET_MS = (Number(process.env.TUTOR_STREAM_SECONDS) || 50) * 1000;
const MAX_RULES = 1500000;
const MAX_PARTIAL = 200000;

let client;

function sameSecret(a, b) {
  const h = s => createHash('sha256').update(String(s)).digest();
  return timingSafeEqual(h(a), h(b));
}

function str(v, max) {
  return typeof v === 'string' && v.length <= max ? v : null;
}

// Builds the Messages API request for a task, or returns an error string.
function buildRequest(body) {
  const { task } = body;
  const partial = body.partial == null ? null : str(body.partial, MAX_PARTIAL);
  const base = {
    model: MODEL,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    thinking: { type: 'adaptive', display: 'summarized' },
  };
  // A cut-off reply goes back in as the assistant's turn, with a nudge to carry on
  const withPartial = first => partial
    ? [{ role: 'user', content: first }, { role: 'assistant', content: partial }, { role: 'user', content: CONTINUE }]
    : [{ role: 'user', content: first }];

  if (task === 'transcribe') {
    const pages = Array.isArray(body.pages) ? body.pages.slice(0, 6) : [];
    if (!pages.length || pages.some(p => !str(p.data, 4000000) || !/^image\/(jpeg|png|webp)$/.test(p.mediaType))) return 'Send between one and six page images.';
    const content = [
      ...pages.map(p => ({ type: 'image', source: { type: 'base64', media_type: p.mediaType, data: p.data } })),
      { type: 'text', text: transcribePrompt(pages.map(p => ({ source: String(p.source || 'Rulebook').slice(0, 80), page: Number(p.page) || 1 }))) },
    ];
    return { ...base, max_tokens: 32000, output_config: { effort: 'low' }, system: TRANSCRIBE_SYSTEM, messages: withPartial(content) };
  }

  if (task === 'figures') {
    const pages = Array.isArray(body.pages) ? body.pages.slice(0, 6) : [];
    if (!pages.length || pages.some(p => !str(p.data, 4000000) || !/^image\/(jpeg|png|webp)$/.test(p.mediaType))) return 'Send between one and six page images.';
    const content = [
      ...pages.map(p => ({ type: 'image', source: { type: 'base64', media_type: p.mediaType, data: p.data } })),
      { type: 'text', text: figuresPrompt(pages.map(p => ({ source: String(p.source || 'Rulebook').slice(0, 80), page: Number(p.page) || 1 }))) },
    ];
    return { ...base, max_tokens: 8000, output_config: { effort: 'low' }, system: FIGURES_SYSTEM, messages: withPartial(content) };
  }

  const rules = str(body.rules, MAX_RULES);
  if (!rules) return 'The rulebook text is missing or longer than this tool takes.';
  const system = [
    { type: 'text', text: SYSTEM },
    { type: 'text', text: rulebookBlock(rules), cache_control: { type: 'ephemeral' } },
  ];
  // After a request was cut off before writing anything, think less so the next one gets going
  const effort = body.quick ? 'low' : 'medium';
  const common = { ...base, system, output_config: { effort } };

  if (task === 'outline') {
    // Structured output always starts a fresh object, so a cut-off plan continues as plain JSON text
    if (partial) return { ...common, max_tokens: 16000, messages: withPartial(outlinePrompt()) };
    return { ...common, max_tokens: 16000, output_config: { effort, format: { type: 'json_schema', schema: OUTLINE_SCHEMA } },
      messages: [{ role: 'user', content: outlinePrompt() }] };
  }
  if (task === 'board') {
    const { outline } = body;
    if (!outline || !Array.isArray(outline.lessons)) return 'Missing the outline.';
    const figures = Array.isArray(body.figures) ? body.figures.slice(0, 60) : [];
    const views = (Array.isArray(body.views) ? body.views.slice(0, 2) : []).filter(v => str(v.data, 2000000) && /^image\/(jpeg|png|webp)$/.test(v.mediaType));
    const prompt = boardPrompt({ outline, figures, views });
    const content = views.length ? [...views.map(v => ({ type: 'image', source: { type: 'base64', media_type: v.mediaType, data: v.data } })), { type: 'text', text: prompt }] : prompt;
    return { ...common, max_tokens: 32000, messages: withPartial(content) };
  }
  if (task === 'lesson') {
    const { outline, board, section } = body;
    if (!outline || !board || !section) return 'Missing the outline, table or lesson.';
    if (JSON.stringify(outline).length > 40000 || JSON.stringify(board).length > 80000) return 'The table is too big.';
    const figures = Array.isArray(body.figures) ? body.figures.slice(0, 60) : [];
    return { ...common, max_tokens: 32000, messages: withPartial(lessonPrompt({ outline, board, section, figures })) };
  }
  if (task === 'section') {
    const { outline, section } = body;
    if (!outline || !Array.isArray(outline.lessons) || !section || !['overview', 'lesson', 'reference', 'teach'].includes(section.kind)) return 'Missing the outline or section.';
    if (JSON.stringify(outline).length > 40000) return 'The outline is too long.';
    const figures = Array.isArray(body.figures) ? body.figures.slice(0, 60) : [];
    return { ...common, max_tokens: 32000, messages: withPartial(sectionPrompt({ outline, section, figures })) };
  }
  if (task === 'ask') {
    const question = str(body.question, 4000);
    if (!question || !question.trim()) return 'Ask a question.';
    const history = (Array.isArray(body.history) ? body.history : []).slice(-12)
      .filter(m => (m.role === 'user' || m.role === 'assistant') && str(m.text, 20000))
      .map(m => ({ role: m.role, content: m.text }));
    // The history has to start with a question and alternate from there
    while (history.length && history[0].role !== 'user') history.shift();
    const turns = history.filter((m, i) => i === 0 || m.role !== history[i - 1].role);
    if (turns.length && turns[turns.length - 1].role === 'user') turns.pop();
    const messages = [...turns, ...withPartial(askPrompt(question))];
    return { ...common, max_tokens: 16000, messages };
  }
  return 'Unknown task.';
}

function describeClaude(err, ai) {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    if (ai === 'claude') return { message: 'Anthropic turned down your API key. Check it under Choose the AI.', retry: false, kind: 'key' };
    return { message: "The server's Anthropic API key was rejected.", retry: false };
  }
  if (err instanceof Anthropic.RateLimitError) return { message: 'Claude is busy right now.', retry: true };
  if (err instanceof Anthropic.BadRequestError) return { message: `Claude couldn't take this request: ${err.message}`, retry: false };
  if (err instanceof Anthropic.InternalServerError || err instanceof Anthropic.APIConnectionError) {
    return { message: 'Claude had a hiccup.', retry: true };
  }
  if (err instanceof Anthropic.APIError) return { message: `Claude returned an error (${err.status ?? 'network'}).`, retry: (err.status ?? 500) >= 500 };
  return { message: 'Something went wrong talking to Claude.', retry: true };
}

async function streamClaude(anthropic, request, send, signal) {
  const stream = anthropic.beta.messages.stream(request);
  signal.addEventListener('abort', () => stream.abort(), { once: true });
  for await (const event of stream) {
    if (event.type !== 'content_block_delta') continue;
    if (event.delta.type === 'text_delta') send({ type: 'text', text: event.delta.text });
    else if (event.delta.type === 'thinking_delta') send({ type: 'think', text: event.delta.thinking });
  }
  const message = await stream.finalMessage();
  return { stop: message.stop_reason, usage: message.usage };
}

// ---------- ChatGPT ----------
// The tasks above are written as Claude requests; this turns one into the
// same request for OpenAI's Responses API and streams it back the same way.

class OpenAIError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function toOpenAI(request, summaries) {
  const system = typeof request.system === 'string' ? request.system : request.system.map(b => b.text).join('\n\n');
  const part = b => (b.type === 'image'
    ? { type: 'input_image', image_url: `data:${b.source.media_type};base64,${b.source.data}`, detail: 'high' }
    : { type: 'input_text', text: b.text });
  const { effort, format } = request.output_config || {};
  return {
    model: OPENAI_MODEL,
    // The instructions lead the input, where they're the same every time and get cached
    input: [
      { role: 'developer', content: system },
      ...request.messages.map(m => (m.role === 'assistant'
        ? { role: 'assistant', content: typeof m.content === 'string' ? m.content : m.content.map(b => b.text).join('') }
        : { role: 'user', content: typeof m.content === 'string' ? m.content : m.content.map(part) })),
    ],
    max_output_tokens: request.max_tokens,
    reasoning: { effort: effort || 'medium', ...(summaries ? { summary: 'auto' } : {}) },
    ...(format ? { text: { format: { type: 'json_schema', name: 'outline', schema: format.schema, strict: true } } } : {}),
    store: false,
    stream: true,
  };
}

async function openAIError(res) {
  let body = {};
  try { body = await res.json(); } catch {}
  const e = body.error || {};
  return new OpenAIError(res.status, e.message || `OpenAI answered ${res.status}.`, e.code);
}

async function streamOpenAI(request, key, send, signal) {
  const post = summaries => fetch(OPENAI_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(toOpenAI(request, summaries)),
    signal,
  });
  let res = await post(true);
  if (!res.ok) {
    let err = await openAIError(res);
    // Thinking summaries can need a verified OpenAI organization; go on without them
    if (res.status === 400 && /summar|verif/i.test(err.message)) {
      res = await post(false);
      err = res.ok ? null : await openAIError(res);
    }
    if (err) throw err;
  }

  let result = null;
  let thought = false;
  let refused = false;
  const finish = (response, stop) => { result = { stop: refused ? 'refusal' : stop, usage: response && response.usage }; };
  // Each server-sent event is a few lines; the JSON on its data: lines is all that matters
  const handle = chunk => {
    const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n');
    if (!data || data === '[DONE]') return;
    const ev = JSON.parse(data);
    const response = ev.response || {};
    if (ev.type === 'response.output_text.delta') send({ type: 'text', text: ev.delta });
    else if (ev.type === 'response.reasoning_summary_text.delta') { thought = true; send({ type: 'think', text: ev.delta }); }
    else if (ev.type === 'response.reasoning_summary_part.added' && thought) send({ type: 'think', text: '\n\n' });
    else if (ev.type === 'response.refusal.delta') refused = true;
    else if (ev.type === 'response.completed') finish(response, 'end_turn');
    else if (ev.type === 'response.incomplete') {
      const why = response.incomplete_details && response.incomplete_details.reason;
      finish(response, why === 'max_output_tokens' ? 'max_tokens' : why === 'content_filter' ? 'refusal' : 'end_turn');
    } else if (ev.type === 'response.failed') {
      const e = response.error || {};
      throw new OpenAIError(500, e.message || 'The reply failed.', e.code);
    } else if (ev.type === 'error') {
      const e = ev.error || ev;
      throw new OpenAIError(ev.status || 500, e.message || 'The reply failed.', e.code);
    }
  };
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true }).replace(/\r/g, '');
    let gap;
    while ((gap = buf.indexOf('\n\n')) >= 0) {
      handle(buf.slice(0, gap));
      buf = buf.slice(gap + 2);
    }
  }
  handle(buf);
  if (!result) throw new OpenAIError(502, 'The reply broke off.');
  return result;
}

function describeOpenAI(err) {
  if (!(err instanceof OpenAIError)) return { message: 'Couldn’t reach OpenAI.', retry: true };
  const { status, code } = err;
  if (status === 401) return { message: 'OpenAI turned down your API key. Check it under Choose the AI.', retry: false, kind: 'key' };
  if (code === 'insufficient_quota') return { message: 'Your OpenAI account is out of credit. Add some at platform.openai.com.', retry: false };
  if (status === 429) return { message: 'ChatGPT is busy right now.', retry: true };
  if (status === 404 || code === 'model_not_found') return { message: `Your OpenAI account can’t use ${OPENAI_MODEL}.`, retry: false };
  if (status === 400 || status === 403) return { message: `ChatGPT couldn’t take this request: ${err.message}`, retry: false };
  if (status >= 500) return { message: 'ChatGPT had a hiccup.', retry: true };
  return { message: `OpenAI returned an error (${status}).`, retry: false };
}

// What a visitor's own key can look like: printable, no spaces, a sensible length
const OWN_KEY = /^[\x21-\x7e]{8,400}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  const ai = ['claude', 'openai'].includes(req.headers['x-tutor-ai']) ? req.headers['x-tutor-ai'] : 'jared';
  let key = null;
  if (ai === 'jared') {
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(503).json({ error: 'setup', message: 'Jared’s Claude isn’t set up on this server. Choose the AI to use your own key instead.' });
    }
    const passcode = process.env.TUTOR_PASSCODE;
    if (passcode && !sameSecret(req.headers['x-tutor-passcode'] || '', passcode)) {
      return res.status(401).json({ error: 'passcode', message: 'This needs the passcode.' });
    }
  } else {
    key = String(req.headers['x-tutor-key'] || '').trim();
    if (!OWN_KEY.test(key)) {
      return res.status(400).json({ error: 'key', message: `Add your ${ai === 'openai' ? 'OpenAI' : 'Anthropic'} API key under Choose the AI.` });
    }
  }
  const request = buildRequest(req.body || {});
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
    let end;
    if (ai === 'openai') end = await streamOpenAI(request, key, send, ctrl.signal);
    else {
      // A visitor's key gets a client of its own, made for this request only
      const anthropic = ai === 'claude' ? new Anthropic({ apiKey: key }) : (client = client || new Anthropic());
      end = await streamClaude(anthropic, request, send, ctrl.signal);
    }
    send({ type: 'done', ...end });
  } catch (err) {
    if (cut) send({ type: 'cut' });
    else if (!ctrl.signal.aborted) {
      // With a visitor's key, only the status and message: nothing that could carry the key
      if (ai === 'jared') console.error('tutor:', err);
      else console.error(`tutor (${ai}):`, err.status || '', err.message);
      send({ type: 'error', ...(ai === 'openai' ? describeOpenAI(err) : describeClaude(err, ai)) });
    }
  } finally {
    clearTimeout(timer);
    res.end();
  }
}
