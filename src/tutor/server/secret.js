// The server's secrets for builds. While a tutorial builds on a visitor's own
// API key, the key is kept with the build, sealed (AES-256-GCM) with a key made
// from TUTOR_SECRET, and deleted when the build ends. The build's steps call
// each other with a token made the same way.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';

// TUTOR_SECRET, or else another secret that only the server knows
function secret() {
  const s = process.env.TUTOR_SECRET || process.env.CRON_SECRET || process.env.ANTHROPIC_API_KEY;
  if (!s) throw Object.assign(new Error('Tabletop Tutor needs TUTOR_SECRET on the server to build tutorials.'), { status: 503, setup: true });
  return s;
}

const derive = purpose => createHash('sha256').update(`tabletop-tutor:${purpose}:${secret()}`).digest();

export function seal(text) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', derive('keys'), iv);
  const data = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map(b => b.toString('base64url')).join('.');
}

// The sealed text, or null if it can't be opened (say the secret changed)
export function unseal(sealed) {
  try {
    const [iv, tag, data] = String(sealed).split('.').map(s => Buffer.from(s, 'base64url'));
    const decipher = createDecipheriv('aes-256-gcm', derive('keys'), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export function workerToken(id) {
  return createHmac('sha256', derive('worker')).update(String(id)).digest('base64url');
}

export function workerTokenOk(id, token) {
  const a = Buffer.from(workerToken(id));
  const b = Buffer.from(String(token || ''));
  return a.length === b.length && timingSafeEqual(a, b);
}
