// The few Google Drive calls Magpie makes, straight from the browser. All of it
// happens in the app data folder: a hidden folder in the person's own Drive
// that only this app can open.
const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
const FIELDS = "id,name,md5Checksum,createdTime";

export type DriveFile = { id: string; name: string; md5Checksum?: string; createdTime?: string };
export type Account = { id: string; email: string; name: string };

export class DriveError extends Error {
  constructor(message: string, readonly kind: "reconnect" | "full" | "busy" | "offline" | "failed") {
    super(message);
  }
}

let token: { value: string; until: number } | null = null;
let asking: Promise<string> | null = null;

export const forgetToken = () => { token = null; };

/** An access token from the server, which holds the long-lived one. */
async function accessToken(): Promise<string> {
  if (token && token.until > Date.now()) return token.value;
  asking ??= (async () => {
    const res = await fetch("/api/stuff/google/token", { method: "POST" }).catch(() => {
      throw new DriveError("You’re offline.", "offline");
    });
    if (res.status === 401) throw new DriveError("Google signed Magpie out. Connect it again.", "reconnect");
    if (!res.ok) throw new DriveError("Couldn’t reach Google just now.", "busy");
    const { accessToken: value, expiresIn } = (await res.json()) as { accessToken: string; expiresIn: number };
    token = { value, until: Date.now() + (expiresIn - 120) * 1000 };
    return value;
  })().finally(() => { asking = null; });
  return asking;
}

async function call(url: string, init: RequestInit = {}, retried = false): Promise<Response> {
  const auth = await accessToken();
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${auth}` } });
  } catch {
    throw new DriveError("You’re offline.", "offline");
  }
  if (res.ok) return res;
  if (res.status === 401 && !retried) {
    forgetToken();
    return call(url, init, true);
  }
  if (res.status === 404) return res;
  const reason = await res.json().then((b) => b?.error?.errors?.[0]?.reason ?? "", () => "");
  if (reason === "storageQuotaExceeded") throw new DriveError("Your Google Drive is full.", "full");
  if (res.status === 401) throw new DriveError("Google signed Magpie out. Connect it again.", "reconnect");
  if (res.status === 429 || res.status >= 500 || /rateLimit/i.test(reason)) throw new DriveError("Google Drive is busy. Trying again soon.", "busy");
  throw new DriveError(`Google Drive answered ${res.status}${reason ? ` (${reason})` : ""}.`, "failed");
}

export async function whoAmI(): Promise<Account> {
  const { user } = await (await call(`${API}/about?fields=user(displayName,emailAddress,permissionId)`)).json();
  return { id: user.permissionId ?? user.emailAddress, email: user.emailAddress ?? "", name: user.displayName ?? "" };
}

/** Lists files in the app folder, oldest first. */
export async function list(q?: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let page = "";
  do {
    const params = new URLSearchParams({
      spaces: "appDataFolder", pageSize: "1000", orderBy: "createdTime", fields: `nextPageToken,files(${FIELDS})`,
      ...(q ? { q } : {}), ...(page ? { pageToken: page } : {}),
    });
    const body = await (await call(`${API}/files?${params}`)).json();
    files.push(...(body.files ?? []));
    page = body.nextPageToken ?? "";
  } while (page);
  return files;
}

/** The file's contents, or null if it's gone. */
export async function download(id: string): Promise<Blob | null> {
  const res = await call(`${API}/files/${encodeURIComponent(id)}?alt=media`);
  return res.status === 404 ? null : res.blob();
}

export async function create(name: string, body: Blob): Promise<DriveFile> {
  const boundary = `magpie${Math.random().toString(36).slice(2)}`;
  const meta = JSON.stringify({ name, parents: ["appDataFolder"] });
  const multipart = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: ${body.type}\r\n\r\n`,
    body,
    `\r\n--${boundary}--`,
  ]);
  const res = await call(`${UPLOAD}/files?uploadType=multipart&fields=${FIELDS}`, {
    method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body: multipart,
  });
  if (!res.ok) throw new DriveError("Google Drive didn’t take the file.", "failed");
  return res.json();
}

/** Replaces the file's contents, or null if it's gone. */
export async function update(id: string, body: Blob): Promise<DriveFile | null> {
  const res = await call(`${UPLOAD}/files/${encodeURIComponent(id)}?uploadType=media&fields=${FIELDS}`, {
    method: "PATCH", headers: { "Content-Type": body.type }, body,
  });
  return res.status === 404 ? null : res.json();
}

export async function remove(id: string): Promise<void> {
  await call(`${API}/files/${encodeURIComponent(id)}`, { method: "DELETE" });
}
