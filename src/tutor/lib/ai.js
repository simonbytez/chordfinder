// Which AI builds the tutorials: the one the visitor connected to boomcat (see
// src/ai/settings.ts), or "Jared's Claude", which runs on the key kept on the
// server and is only offered here.
import { useEffect, useState } from 'react';
import { chosenAi, getAi, subscribeAi } from '../../ai/settings';

const AI_KEY = 'tabletop-tutor:ai';
const CHANGED = 'tutor-ai';
const JARED = { id: 'jared', label: 'Jared’s Claude', name: 'Claude', company: 'Anthropic', model: '', key: '', ready: true };

export function usingJared() {
  try { return localStorage.getItem(AI_KEY) === 'jared'; } catch { return false; }
}

export function setUsingJared(on) {
  try {
    if (on) localStorage.setItem(AI_KEY, 'jared');
    else localStorage.removeItem(AI_KEY);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

// { id, label, name, company, model, key, ready }
export function currentAi() {
  // Read first either way: it moves in any key this app kept before the site had one place for them
  const { provider, model, key, label, ready } = chosenAi(getAi());
  return usingJared() ? JARED : { id: provider.id, label, name: provider.name, company: provider.company, model, key, ready };
}

// The same, kept current as it changes here or in another tab
export function useAi() {
  const [ai, setAi] = useState(currentAi);
  useEffect(() => {
    const update = () => setAi(currentAi());
    const stop = subscribeAi(update);
    window.addEventListener(CHANGED, update);
    window.addEventListener('storage', update);
    return () => { stop(); window.removeEventListener(CHANGED, update); window.removeEventListener('storage', update); };
  }, []);
  return ai;
}
