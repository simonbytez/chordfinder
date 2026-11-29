// Which AI builds the tutorials, plus the visitor's own API keys. ChatGPT and
// "Your Claude" run on a key the visitor pastes in, saved in this browser;
// "Jared's Claude" runs on the key kept on the server.
import { useEffect, useState } from 'react';

// In the order they're offered; the first is the default
export const AIS = {
  openai: {
    label: 'ChatGPT', name: 'ChatGPT', company: 'OpenAI',
    about: 'GPT on your own OpenAI API key.',
    keyHint: 'sk-…', keyUrl: 'https://platform.openai.com/api-keys', keySite: 'platform.openai.com/api-keys',
  },
  claude: {
    label: 'Your Claude', name: 'Claude', company: 'Anthropic',
    about: 'Claude on your own Anthropic API key.',
    keyHint: 'sk-ant-…', keyUrl: 'https://console.anthropic.com/settings/keys', keySite: 'console.anthropic.com',
  },
  jared: {
    label: 'Jared’s Claude', name: 'Claude',
    about: 'Runs on the site’s own key. Nothing to set up.',
  },
};
export const DEFAULT_AI = 'openai';

const AI_KEY = 'tabletop-tutor:ai';
const keyName = ai => `tabletop-tutor:key:${ai}`;
const CHANGED = 'tutor-ai';

function read(name) {
  try { return localStorage.getItem(name) || ''; } catch { return ''; }
}

function write(name, value) {
  try {
    if (value) localStorage.setItem(name, value);
    else localStorage.removeItem(name);
  } catch {}
}

export function currentAi() {
  const ai = read(AI_KEY);
  return AIS[ai] ? ai : DEFAULT_AI;
}

export function aiName() {
  return AIS[currentAi()].name;
}

// The visitor's own key for 'claude' or 'openai'
export function keyFor(ai) {
  return ai === 'jared' ? '' : read(keyName(ai));
}

// Whether the AI has what it needs to run
export function ready(ai) {
  return ai === 'jared' || !!keyFor(ai);
}

// What's wrong with a key pasted in for `ai`, or ''
export function keyProblem(ai, key) {
  if (ai === 'jared') return '';
  if (!key) return `Paste your ${AIS[ai].company} API key first.`;
  if (!/^[\x21-\x7e]+$/.test(key)) return 'An API key is letters, numbers and dashes, with no spaces.';
  if (ai === 'claude' && key.startsWith('sk-') && !key.startsWith('sk-ant-')) return 'That looks like an OpenAI key. Anthropic keys start with sk-ant-.';
  if (ai === 'openai' && key.startsWith('sk-ant-')) return 'That’s an Anthropic key. Choose Your Claude for it, or paste an OpenAI key.';
  return '';
}

// keys: { claude?, openai? }, each saved as given (an empty one is forgotten)
export function saveAi(ai, keys = {}) {
  write(AI_KEY, ai);
  for (const k of ['claude', 'openai']) if (k in keys) write(keyName(k), (keys[k] || '').trim());
  window.dispatchEvent(new Event(CHANGED));
}

// The chosen AI as { id, label, name, ready, ... }, kept current as it changes here or in another tab
export function useAi() {
  const [state, setState] = useState(() => ({ ai: currentAi(), ready: ready(currentAi()) }));
  useEffect(() => {
    const update = () => setState({ ai: currentAi(), ready: ready(currentAi()) });
    window.addEventListener(CHANGED, update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener(CHANGED, update); window.removeEventListener('storage', update); };
  }, []);
  return { id: state.ai, ready: state.ready, ...AIS[state.ai] };
}
