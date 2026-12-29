// What the two routes that take reports share. Edge only.
import { NextRequest } from "next/server";
import type { Database } from "./misses-db";

/** The D1 binding, where Cloudflare Pages puts it (as getRequestContext() of next-on-pages reads it). undefined without it. */
const context = () => (globalThis as { [key: symbol]: { env?: { DB?: Database }; ctx?: { waitUntil(p: Promise<unknown>): void } } | undefined })[Symbol.for("__cloudflare-request-context__")];
export const database = () => context()?.env?.DB;
/** Do something after the answer has gone out */
export const later = (p: Promise<unknown>) => context()?.ctx?.waitUntil(p.catch((e) => console.error(e)));

export const done = (status = 204) => new Response(null, { status });

/** The body as JSON, or the status that refuses it. Other sites' pages cannot send from a visitor's browser; anything else can, the daily limits hold for that. */
export async function read(req: NextRequest, max: number): Promise<{ body: unknown } | { refused: Response }> {
  const origin = req.headers.get("origin");
  if (origin && origin.replace(/^https?:\/\//, "") !== req.headers.get("host")) return { refused: done(403) };
  if (Number(req.headers.get("content-length") ?? 0) > max) return { refused: done(413) };
  try {
    const text = await req.text();
    return text.length > max ? { refused: done(413) } : { body: JSON.parse(text) };
  } catch {
    return { refused: done(400) };
  }
}
