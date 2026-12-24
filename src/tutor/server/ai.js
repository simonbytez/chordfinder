// Tabletop Tutor's line to the AI, shared by the Ask route (pages/api/tutor.js)
// and the server's tutorial builds (build.js). A task (plan an outline, find the
// rulebook's pictures, design the table, write a lesson or a section, answer a
// question, transcribe scanned pages) becomes a prompt for one of four AIs:
//   jared   Claude on this server's ANTHROPIC_API_KEY. If TUTOR_PASSCODE is set,
//           callers must give it, so strangers can't spend the key.
//   claude, openai, gemini
//           The AI the visitor connected to boomcat, on their own key and the
//           model they picked (see src/ai).
// Replies stream back as events: {type:'think'|'text', text}.
import Anthropic from '@anthropic-ai/sdk';
import { createHash, timingSafeEqual } from 'crypto';
import {
  SYSTEM, rulebookBlock, outlinePrompt, OUTLINE_SCHEMA, sectionPrompt, askPrompt,
  TRANSCRIBE_SYSTEM, transcribePrompt, CONTINUE, FIGURES_SYSTEM, figuresPrompt, boardPrompt, lessonPrompt,
} from './prompts';
import { PROVIDERS, provider } from '../../ai/providers';
import { readEngine } from '../../ai/server';

// What Jared's Claude runs on
const MODEL = 'claude-opus-5-5';
// TUTOR_OPENAI_URL points ChatGPT requests elsewhere, such as a proxy or a local stand-in for testing
const OPENAI_URL = process.env.TUTOR_OPENAI_URL || 'https://api.openai.com/v1/responses';
// Each request stops itself before the hosting time limit (60s, see
// vercel.json) and the page continues it in a new request.
export const BUDGET_MS = (Number(process.env.TUTOR_STREAM_SECONDS) || 50) * 1000;
const MAX_RULES = 1500000;
const MAX_PARTIAL = 200000;

let client;

export function sameSecret(a, b) {
  const h = s => createHash('sha256').update(String(s)).digest();
  return timingSafeEqual(h(a), h(b));
}

function str(v, max) {
  return typeof v === 'string' && v.length <= max ? v : null;
}

// Builds the Messages API request for a task, or returns an error string.
export function buildRequest(body) {
  const { task } = body;
  const partial = body.partial == null ? null : str(body.partial, MAX_PARTIAL);
  const base = {
    // The model is filled in when it's sent (see stream)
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

const cantUse = (ai, model) => `Your ${provider(ai).company} account can’t use ${model}. Pick another model under Choose the AI.`;

function describeClaude(err, ai, model) {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    if (ai === 'claude') return { message: 'Anthropic turned down your API key. Check it under Choose the AI.', retry: false, kind: 'key' };
    return { message: "The server's Anthropic API key was rejected.", retry: false };
  }
  if (err instanceof Anthropic.NotFoundError && ai === 'claude') return { message: cantUse(ai, model), retry: false, kind: 'key' };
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

const systemText = request => (typeof request.system === 'string' ? request.system : request.system.map(b => b.text).join('\n\n'));
const plainText = content => (typeof content === 'string' ? content : content.map(b => b.text).join(''));

// Reads a stream of server-sent events, handing over the JSON in each one
async function readEvents(res, handle) {
  const event = chunk => {
    // Each event is a few lines; the JSON on its data: lines is all that matters
    const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n');
    if (data && data !== '[DONE]') handle(JSON.parse(data));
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
      event(buf.slice(0, gap));
      buf = buf.slice(gap + 2);
    }
  }
  event(buf);
}

function toOpenAI(request, summaries) {
  const part = b => (b.type === 'image'
    ? { type: 'input_image', image_url: `data:${b.source.media_type};base64,${b.source.data}`, detail: 'high' }
    : { type: 'input_text', text: b.text });
  const { effort, format } = request.output_config || {};
  return {
    model: request.model,
    // The instructions lead the input, where they're the same every time and get cached
    input: [
      { role: 'developer', content: systemText(request) },
      ...request.messages.map(m => (m.role === 'assistant'
        ? { role: 'assistant', content: plainText(m.content) }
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
  await readEvents(res, ev => {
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
  });
  if (!result) throw new OpenAIError(502, 'The reply broke off.');
  return result;
}

function describeOpenAI(err, model) {
  if (!(err instanceof OpenAIError)) return { message: 'Couldn’t reach OpenAI.', retry: true };
  const { status, code } = err;
  if (status === 401) return { message: 'OpenAI turned down your API key. Check it under Choose the AI.', retry: false, kind: 'key' };
  if (code === 'insufficient_quota') return { message: 'Your OpenAI account is out of credit. Add some at platform.openai.com.', retry: false };
  if (status === 429) return { message: 'ChatGPT is busy right now.', retry: true };
  if (status === 404 || code === 'model_not_found') return { message: cantUse('openai', model), retry: false, kind: 'key' };
  if (status === 400 || status === 403) return { message: `ChatGPT couldn’t take this request: ${err.message}`, retry: false };
  if (status >= 500) return { message: 'ChatGPT had a hiccup.', retry: true };
  return { message: `OpenAI returned an error (${status}).`, retry: false };
}

// ---------- Gemini ----------

const GEMINI_URL = process.env.TUTOR_GEMINI_URL || 'https://generativelanguage.googleapis.com/v1beta/models';

class GeminiError extends Error {
  constructor(status, message, badKey) {
    super(message);
    this.status = status;
    this.badKey = badKey;
  }
}

// Exported for the request-shape test, which sends it to Google without a key
export function toGemini(request) {
  const part = b => (b.type === 'image' ? { inlineData: { mimeType: b.source.media_type, data: b.source.data } } : { text: b.text });
  const { effort, format } = request.output_config || {};
  return {
    systemInstruction: { parts: [{ text: systemText(request) }] },
    contents: request.messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: typeof m.content === 'string' ? [{ text: m.content }] : m.content.map(part),
    })),
    generationConfig: {
      maxOutputTokens: request.max_tokens,
      thinkingConfig: { includeThoughts: true, thinkingLevel: (effort || 'medium').toUpperCase() },
      ...(format ? { responseMimeType: 'application/json', responseJsonSchema: format.schema } : {}),
    },
  };
}

async function streamGemini(request, key, send, signal) {
  const res = await fetch(`${GEMINI_URL}/${encodeURIComponent(request.model)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(toGemini(request)),
    signal,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    // Some errors come wrapped in a list
    const e = ((Array.isArray(body) ? body[0] : body) || {}).error || {};
    throw new GeminiError(res.status, e.message || `Google answered ${res.status}.`, (e.details || []).some(d => d.reason === 'API_KEY_INVALID'));
  }
  let stop = null;
  let usage;
  await readEvents(res, ev => {
    if (ev.error) throw new GeminiError(ev.error.code || 500, ev.error.message || 'The reply failed.');
    if (ev.usageMetadata) usage = ev.usageMetadata;
    if (ev.promptFeedback && ev.promptFeedback.blockReason) stop = 'refusal';
    const [first] = ev.candidates || [];
    if (!first) return;
    for (const p of (first.content && first.content.parts) || []) if (p.text) send({ type: p.thought ? 'think' : 'text', text: p.text });
    const why = first.finishReason;
    if (why) stop = why === 'MAX_TOKENS' ? 'max_tokens' : /SAFETY|PROHIBITED|BLOCKLIST|SPII|RECITATION/.test(why) ? 'refusal' : 'end_turn';
  });
  if (!stop) throw new GeminiError(502, 'The reply broke off.');
  return { stop, usage };
}

function describeGemini(err, model) {
  if (!(err instanceof GeminiError)) return { message: 'Couldn’t reach Google.', retry: true };
  const { status } = err;
  if (err.badKey || status === 401 || status === 403) return { message: 'Google turned down your API key. Check it under Choose the AI.', retry: false, kind: 'key' };
  if (status === 429) return { message: 'Your Gemini key has hit its limit for now. Wait a minute, or turn on billing in AI Studio.', retry: true };
  if (status === 404) return { message: cantUse('gemini', model), retry: false, kind: 'key' };
  if (status >= 500) return { message: 'Gemini had a hiccup.', retry: true };
  return { message: `Gemini couldn’t take this request: ${err.message}`, retry: false };
}

export const COMPANY = Object.fromEntries(PROVIDERS.map(p => [p.id, p.company]));
export const NAME = { jared: 'Claude', ...Object.fromEntries(PROVIDERS.map(p => [p.id, p.name])) };

// Checks which AI a request asked for and whether it may use it. `header` reads
// a request header. Returns { ai, key, model } or { status, error, message }.
export function access(header) {
  const asked = header('x-tutor-ai');
  const ai = COMPANY[asked] ? asked : 'jared';
  if (ai === 'jared') {
    if (!process.env.ANTHROPIC_API_KEY) {
      return { status: 503, error: 'setup', message: 'Jared’s Claude isn’t set up on this server. Choose the AI to use your own instead.' };
    }
    const passcode = process.env.TUTOR_PASSCODE;
    if (passcode && !sameSecret(header('x-tutor-passcode') || '', passcode)) {
      return { status: 401, error: 'passcode', message: 'This needs the passcode.' };
    }
    return { ai, key: null, model: MODEL };
  }
  const engine = readEngine({ provider: ai, model: header('x-tutor-model'), key: header('x-tutor-key') });
  if (!engine) return { status: 400, error: 'key', message: `Add your ${COMPANY[ai]} API key under Choose the AI.` };
  return { ai, key: engine.key, model: engine.model };
}

// Builds from before there was a choice of model don't say which they're on
const modelFor = (ai, model) => (ai === 'jared' ? MODEL : model || provider(ai).models[0].id);

// Streams one request's reply through `send`. Resolves to { stop, usage }, or throws.
export async function stream({ ai, key, model, request, send, signal }) {
  const asked = { ...request, model: modelFor(ai, model) };
  if (ai === 'openai') return streamOpenAI(asked, key, send, signal);
  if (ai === 'gemini') return streamGemini(asked, key, send, signal);
  // Haiku has no other model to hand a declined request to
  if (asked.model.includes('haiku')) { delete asked.betas; delete asked.fallbacks; }
  // A visitor's key gets a client of its own, made for this request only
  const anthropic = ai === 'claude' ? new Anthropic({ apiKey: key }) : (client = client || new Anthropic());
  return streamClaude(anthropic, asked, send, signal);
}

// What to tell the visitor about a failed request: { message, retry, kind? }
export function describe(err, ai, model) {
  const on = modelFor(ai, model);
  return ai === 'openai' ? describeOpenAI(err, on) : ai === 'gemini' ? describeGemini(err, on) : describeClaude(err, ai, on);
}
