import { NextRequest, NextResponse } from "next/server";

/** also www, so that there is one address only */
const OLD = new Set(["tierwohl.flaessig.com", "www.tierwohlcheck.ch"]);

/** The address until December 2026: every link to it goes on to the same page at the new one, for good. */
export function middleware(req: NextRequest) {
  if (!OLD.has((req.headers.get("host") ?? "").split(":")[0])) return NextResponse.next();
  const url = new URL(req.nextUrl.pathname + req.nextUrl.search, "https://tierwohlcheck.ch");
  return NextResponse.redirect(url, 308);
}

// not for pages still open in a browser: their scripts and requests must go on working at the old address
export const config = { matcher: ["/((?!api/|_next/|strichcodes/).*)"] };
