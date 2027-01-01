// What the two routes that take reports share. Edge only.
import { NextRequest } from "next/server";
import type { Database } from "./misses-db";

/** The D1 binding, where Cloudflare Pages puts it (as getRequestContext() of next-on-pages reads it). undefined without it. */
const context = () => (globalThis as { [key: symbol]: { env?: { DB?: Database }; ctx?: { waitUntil(p: Promise<unknown>): void } } | undefined })[Symbol.for("__cloudflare-request-context__")];
export const database = () => context()?.env?.DB;
/** Do something after the answer has gone out */
export const later = (p: Promise<unknown>) => context()?.ctx?.waitUntil(p.catch((e) => console.error(e)));

export const done = (status = 204) => new Response(null, { status });

/** The pages inside the iOS and the Android app have these origins (capacitor.config.json) */
const APP_ORIGINS = ["capacitor://localhost", "https://localhost"];

/** A route the apps may call from their own origin: the answer says so, else their web view keeps it from the page */
export const forApps = <R extends Response>(route: (req: NextRequest) => Promise<R>) => async (req: NextRequest) => {
  const res = await route(req), origin = req.headers.get("origin");
  if (origin && APP_ORIGINS.includes(origin)) {
    res.headers.set("Access-Control-Allow-Origin", origin);
    res.headers.append("Vary", "Origin");
  }
  return res;
};
/** What the web view asks before it sends JSON from another origin */
export const preflight = forApps(async (req) =>
  APP_ORIGINS.includes(req.headers.get("origin") ?? "")
    ? new Response(null, { status: 204, headers: { "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } })
    : done(403),
);

/** Another site's page sending from a visitor's browser. Anything that is no browser can claim what it likes: the daily limits hold for that. */
export function foreign(req: NextRequest) {
  const origin = req.headers.get("origin");
  return !!origin && !APP_ORIGINS.includes(origin) && origin.replace(/^https?:\/\//, "") !== req.headers.get("host");
}

/** The body as JSON, or the status that refuses it. */
export async function read(req: NextRequest, max: number): Promise<{ body: unknown } | { refused: Response }> {
  if (foreign(req)) return { refused: done(403) };
  if (Number(req.headers.get("content-length") ?? 0) > max) return { refused: done(413) };
  try {
    const text = await req.text();
    return text.length > max ? { refused: done(413) } : { body: JSON.parse(text) };
  } catch {
    return { refused: done(400) };
  }
}
