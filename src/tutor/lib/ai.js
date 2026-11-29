// Which AI builds the tutorials, plus the visitor's own API keys. "Jared's
// Claude" runs on the key kept on the server; the other two run on a key the
// visitor pastes in, which is saved only in this browser and sent along with
// each request for the server to use and forget.
import { useEffect, useState } from 'react';

export const AIS = {
  jared: {
    label: 'Jared’s Claude', name: 'Claude',
    about: 'Runs on the site’s own key. Nothing to set up.',
  },
  claude: {
    label: 'Your Claude', name: 'Claude', company: 'Anthropic',
    about: 'Claude on your own Anthropic API key.',
    keyHint: 'sk-ant-…', keyUrl: 'https://console.anthropic.com/settings/keys', keySite: 'console.anthropic.com',
  },
  openai: {
    label: 'ChatGPT', name: 'ChatGPT', company: 'OpenAI',
    about: 'GPT on your own OpenAI API key.',
    keyHint: 'sk-…', keyUrl: 'https://platform.openai.com/api-keys', keySite: 'platform.openai.com',
  },
};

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
  return AIS[ai] ? ai : 'jared';
}

export function aiName() {
  return AIS[currentAi()].name;
}

// The visitor's own key for 'claude' or 'openai'
export function keyFor(ai) {
  return ai === 'jared' ? '' : read(keyName(ai));
}

// keys: { claude, openai }, each saved as given (an empty one is forgotten)
export function saveAi(ai, keys) {
  write(AI_KEY, ai === 'jared' ? '' : ai);
  for (const k of ['claude', 'openai']) if (k in keys) write(keyName(k), (keys[k] || '').trim());
  window.dispatchEvent(new Event(CHANGED));
}

// The chosen AI as { id, label, name, ... }, kept current as it changes here or in another tab
export function useAi() {
  const [ai, setAi] = useState(currentAi);
  useEffect(() => {
    const update = () => setAi(currentAi());
    window.addEventListener(CHANGED, update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener(CHANGED, update); window.removeEventListener('storage', update); };
  }, []);
  return { id: ai, ...AIS[ai] };
}
