// Magpie's connection to Google Drive (see src/stuff/server/google.ts).
//   GET  status      { configured, connected }
//   GET  start       off to Google's consent page; ?back= is where to return to
//   GET  callback    back from Google
//   POST token       { accessToken, expiresIn } for calling Drive from the browser
//   POST disconnect
import { connection } from "next/server";
import * as google from "@stuff/server/google";

type Context = { params: Promise<{ action: string }> };

const missing = () => Response.json({ error: "missing" }, { status: 404 });

export async function GET(req: Request, { params }: Context) {
  await connection();
  const { action } = await params;
  if (action === "status") return google.status(req);
  if (action === "start") return google.start(req);
  if (action === "callback") return google.finish(req);
  return missing();
}

export async function POST(req: Request, { params }: Context) {
  await connection();
  const { action } = await params;
  // Another site's form can't ask for tokens or disconnect someone
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return Response.json({ error: "denied" }, { status: 403 });
  if (action === "token") return google.token(req);
  if (action === "disconnect") return google.disconnect(req);
  return missing();
}
