// Connecting Google Drive. The browser gets short-lived access tokens; the
// refresh token that makes them stays in an HttpOnly cookie, sealed with a key
// only this server has. Nothing is stored on the server.
//   STUFF_GOOGLE_CLIENT_ID, STUFF_GOOGLE_CLIENT_SECRET   the Google OAuth app (see README.md)
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "crypto";

export const SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SESSION = "stuff_google";
const HANDSHAKE = "stuff_google_start";
const PATH = "/api/stuff/google";

export function app(): { id: string; secret: string } | null {
  const id = process.env.STUFF_GOOGLE_CLIENT_ID;
  const secret = process.env.STUFF_GOOGLE_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
}

// ---------- Sealed cookies ----------

const key = (purpose: string) => createHash("sha256").update(`stuff:${purpose}:${app()?.secret ?? ""}`).digest();

export function seal(purpose: string, text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(purpose), iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

/** The sealed text, or null if it was changed or sealed with another key. */
export function unseal(purpose: string, sealed: string): string | null {
  try {
    const [iv, tag, data] = sealed.split(".").map((s) => Buffer.from(s, "base64url"));
    if (tag.length !== 16) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(purpose), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

function readCookie(req: Request, name: string): string | null {
  const raw = (req.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return raw ? raw.slice(name.length + 1) : null;
}

function cookie(req: Request, name: string, value: string, maxAge: number): string {
  const secure = origin(req).startsWith("https:") ? "; Secure" : "";
  return `${name}=${value}; Path=${PATH}; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

/** The site's address as the visitor sees it, which Google checks the callback against. */
function origin(req: Request): string {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0] ?? url.protocol.slice(0, -1);
  return `${proto}://${host}`;
}

const callback = (req: Request) => `${origin(req)}${PATH}/callback`;

/** Only pages of this app: anything else would let a link here send people off-site. */
const safeBack = (back: string | null) => (back && /^\/stuff(?:[/?][\w\-/?=&%.]*)?$/.test(back) ? back : "/stuff/settings");

const none = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...none, ...headers } });

function redirect(to: string, cookies: string[]): Response {
  const headers = new Headers({ Location: to, ...none });
  for (const c of cookies) headers.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers });
}

// ---------- The steps ----------

export function status(req: Request): Response {
  const sealed = readCookie(req, SESSION);
  return json({ configured: !!app(), connected: !!(app() && sealed && unseal("session", sealed)) });
}

/** Sends the visitor to Google to say yes. */
export function start(req: Request): Response {
  const google = app();
  if (!google) return json({ error: "Google isn’t set up on this server." }, 503);
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const back = safeBack(new URL(req.url).searchParams.get("back"));
  const params = new URLSearchParams({
    client_id: google.id,
    redirect_uri: callback(req),
    response_type: "code",
    scope: SCOPE,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    // Google only hands out a refresh token when it asks for consent
    access_type: "offline",
    prompt: "consent",
  });
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, [
    cookie(req, HANDSHAKE, seal("handshake", JSON.stringify({ state, verifier, back })), 900),
  ]);
}

type Tokens = { access_token?: string; refresh_token?: string; expires_in?: number; scope?: string; error?: string };

async function askGoogle(params: Record<string, string>): Promise<{ status: number; body: Tokens }> {
  const google = app();
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: google!.id, client_secret: google!.secret, ...params }),
    cache: "no-store",
  });
  return { status: res.status, body: (await res.json().catch(() => ({}))) as Tokens };
}

/** Google sends the visitor back here with a code to trade for tokens. */
export async function finish(req: Request): Promise<Response> {
  const query = new URL(req.url).searchParams;
  const handshake = app() && unseal("handshake", readCookie(req, HANDSHAKE) ?? "");
  const { state, verifier, back } = handshake ? JSON.parse(handshake) : { state: "", verifier: "", back: "/stuff/settings" };
  const done = (outcome: string, extra: string[] = []) =>
    redirect(`${back}${back.includes("?") ? "&" : "?"}google=${outcome}`, [cookie(req, HANDSHAKE, "", 0), ...extra]);

  const given = Buffer.from(query.get("state") ?? "");
  const expected = Buffer.from(state);
  if (!state || given.length !== expected.length || !timingSafeEqual(given, expected)) return done("expired");
  if (query.get("error")) return done("cancelled");

  let reply;
  try {
    reply = await askGoogle({
      grant_type: "authorization_code", code: query.get("code") ?? "", redirect_uri: callback(req), code_verifier: verifier,
    });
  } catch {
    return done("failed");
  }
  const { refresh_token: refresh, scope = "" } = reply.body;
  if (reply.status !== 200 || !refresh) {
    console.error("stuff google: trading the code", reply.status, reply.body.error);
    return done("failed");
  }
  // The consent page has a checkbox for Drive, and it can be left unticked
  if (!scope.split(" ").includes(SCOPE)) return done("unticked");
  return done("connected", [cookie(req, SESSION, seal("session", refresh), 400 * 86400)]);
}

/** A fresh access token for the browser to call Drive with. */
export async function token(req: Request): Promise<Response> {
  const refresh = app() && unseal("session", readCookie(req, SESSION) ?? "");
  if (!refresh) return json({ error: "reconnect" }, 401);
  let reply;
  try {
    reply = await askGoogle({ grant_type: "refresh_token", refresh_token: refresh });
  } catch {
    return json({ error: "busy" }, 502);
  }
  if (reply.body.error === "invalid_grant") {
    return json({ error: "reconnect" }, 401, { "Set-Cookie": cookie(req, SESSION, "", 0) });
  }
  if (reply.status !== 200 || !reply.body.access_token) {
    console.error("stuff google: refreshing", reply.status, reply.body.error);
    return json({ error: "busy" }, 502);
  }
  // Saved again so it lasts another 400 days (the most browsers allow) from each use
  return json({ accessToken: reply.body.access_token, expiresIn: reply.body.expires_in ?? 3600 }, 200, {
    "Set-Cookie": cookie(req, SESSION, seal("session", refresh), 400 * 86400),
  });
}

/**
 * Forgets the connection on this device. The token isn't revoked with Google,
 * because that would sign the person's other devices out too.
 */
export function disconnect(req: Request): Response {
  return json({ ok: true }, 200, { "Set-Cookie": cookie(req, SESSION, "", 0) });
}
