// Each device gets an anonymous id in an HttpOnly cookie, the first time it
// talks to Tabletop Tutor's server, and that id owns its library. The cookie
// only goes to /api/tutor.
import { randomBytes } from 'crypto';

export const COOKIE = 'tt_device';
const ID = /^[A-Za-z0-9_-]{24,64}$/;
const YEARS_10 = 10 * 365 * 86400;

// The device id from a Cookie header, or null
export function deviceFrom(cookieHeader) {
  for (const part of String(cookieHeader || '').split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE) {
      const value = rest.join('=');
      return ID.test(value) ? value : null;
    }
  }
  return null;
}

export function newDevice() {
  return randomBytes(18).toString('base64url');
}

export function deviceCookie(id) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${id}; Path=/api/tutor; Max-Age=${YEARS_10}; HttpOnly; SameSite=Lax${secure}`;
}
