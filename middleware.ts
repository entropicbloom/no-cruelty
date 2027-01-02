import { NextRequest, NextResponse } from "next/server";
import { database, later } from "./lib/miss-route";
import { purgeDaily } from "./lib/misses-db";

/** also www, so that there is one address only */
const OLD = new Set(["tierwohl.flaessig.com", "www.tierwohlcheck.ch"]);

/** Kinds that have nothing left in a shop since the kinds were read through (2026-12-25): their group. The browser keeps the #id. */
const MOVED: Record<string, string> = { "/lidl/landjaeger": "/lidl/charcuterie", "/lidl/glace-sandwich": "/lidl/ice_cream", "/denner/caramel": "/denner/sweets" };

/** The address until December 2026: every link to it goes on to the same page at the new one, for good. */
export function middleware(req: NextRequest) {
  // sent photos past their time are deleted: the first page request of a day does it, crawlers' included
  const db = database();
  if (db) later(purgeDaily(db, new Date().toISOString().slice(0, 10)));
  if (!OLD.has((req.headers.get("host") ?? "").split(":")[0])) {
    const [, path, md] = req.nextUrl.pathname.match(/^(.*?)(\.md)?$/)!;
    return MOVED[path] ? NextResponse.redirect(`${req.nextUrl.origin}${MOVED[path]}${md ?? ""}`, 308) : NextResponse.next();
  }
  // joined as text: read as a relative address, a path like //example.com would lead to that site
  return NextResponse.redirect(`https://tierwohlcheck.ch${req.nextUrl.pathname}${req.nextUrl.search}`, 308);
}

// not for pages still open in a browser: their scripts and requests must go on working at the old address
export const config = { matcher: ["/((?!api/|_next/|strichcodes/|produktdaten/).*)"] };
