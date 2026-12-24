import { aiHeaders } from '../../ai/settings';

// Works out what a movie is (or fixes it) with the AI connected to boomcat
export const identify = (id, body) => api(`/${id}/identify`, { method: 'POST', body, headers: aiHeaders() });

// Calls Reel's API and turns failures into errors with the server's message.
export async function api(path, { method = 'GET', body, headers } = {}) {
  const res = await fetch(`/api/movies${path}`, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status}).`), { status: res.status });
  return data;
}

export function runtime(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function bytes(n) {
  if (!n) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 && i > 1 ? 1 : 0)} ${units[i]}`;
}
