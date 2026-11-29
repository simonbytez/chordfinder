// The parts of building a tutorial that the browser and the server share: the
// lesson plan, reading JSON as it streams in, and the build's stages.

export const BUILDING = ['reading', 'planning', 'writing'];

// Rough length of a finished section, for the progress bar
export const EXPECTED = { overview: 5000, lesson: 9000, reference: 4000, teach: 4500 };
// The share of the bar used up by the time lessons are being written
export const START = 0.3;

export function planFrom(outline) {
  const lessons = outline.lessons || [];
  return [
    { key: 'overview', kind: 'overview', title: 'Before you play', summary: 'What the game is, what is in the box, and how to set it up.' },
    ...lessons.map((l, i) => ({ key: `lesson-${i + 1}`, kind: 'lesson', title: l.title, summary: l.summary, covers: l.covers, index: i + 1, total: lessons.length })),
    { key: 'reference', kind: 'reference', title: 'Quick reference', summary: 'The turn, the key numbers and the glossary on one page.' },
    { key: 'teach', kind: 'teach', title: 'Teach it to your group', summary: 'A five-minute teach, first-game tips and the rules people forget.' },
  ];
}

// Reads whatever JSON has arrived so far, closing any open strings and brackets
export function partialJson(s) {
  let stack = [], inStr = false, esc = false, lastSafe = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{' || c === '[') stack.push(c === '{' ? '}' : ']');
    else if (c === '}' || c === ']') stack.pop();
    if (c === ',' || c === '{' || c === '[') lastSafe = i;
  }
  const close = st => st.slice().reverse().join('');
  try { return JSON.parse(s + (inStr ? '"' : '') + close(stack)); } catch {}
  // Otherwise cut back to the last complete value and close from there
  const cut = s.slice(0, lastSafe + 1).replace(/,\s*$/, '');
  const st = [];
  let q = false, e = false;
  for (const c of cut) {
    if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') q = false; continue; }
    if (c === '"') q = true; else if (c === '{' || c === '[') st.push(c === '{' ? '}' : ']'); else if (c === '}' || c === ']') st.pop();
  }
  try { return JSON.parse(cut + close(st)); } catch { return null; }
}

// A finished JSON reply, with any Markdown fence around it taken off
export function parseJson(text) {
  const s = String(text || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '');
  return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
}

const HEX = /^#[0-9a-f]{6}$/i;

// The game's details from an outline, whole or half-written
export function metaFrom(o) {
  const meta = {};
  if (typeof o.title === 'string' && o.title) meta.title = o.title;
  if (typeof o.tagline === 'string') meta.tagline = o.tagline;
  if (typeof o.emoji === 'string') meta.emoji = o.emoji;
  if (HEX.test(o.color || '')) meta.color = o.color;
  ['players', 'playTime', 'age', 'pitch', 'goal'].forEach(k => { if (typeof o[k] === 'string') meta[k] = o[k]; });
  if (Number.isFinite(o.weight)) meta.weight = Math.max(1, Math.min(5, Math.round(o.weight)));
  return meta;
}

// Trims the table to what a lesson's writer needs
export function tableBrief(board) {
  const { regions, links, ...brief } = board;
  return brief;
}
