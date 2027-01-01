import { NextRequest, NextResponse } from "next/server";
import { choose, MAX_CANDIDATES } from "@/lib/choose";
import { database, foreign, forApps, preflight } from "@/lib/miss-route";
import { READS_PER_DAY, mayRead } from "@/lib/misses-db";

export const runtime = "edge";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const list = (v: unknown, n: number, max: number) => (Array.isArray(v) ? v.slice(0, n).map((x) => text(x, max)).filter(Boolean) : []);

/** { pack, candidates: ["migros: article (group)"] } -> { choice }: position from 1, 0 for none, null without an answer. */
async function post(req: NextRequest) {
  if (foreign(req)) return NextResponse.json({ error: "Nicht erlaubt" }, { status: 403 });
  try {
    const body = await req.json();
    const p = body?.pack ?? {};
    const pack = JSON.stringify({
      shop: text(p.shop, 20) || null, brand: text(p.brand, 100) || null, name: text(p.name, 200) || null, nameDe: text(p.nameDe, 200) || null,
      words: list(p.words, 10, 60), labels: list(p.labels, 8, 60),
    });
    // an empty line would shift the numbers: refuse instead of dropping it
    const raw: unknown[] = Array.isArray(body?.candidates) ? body.candidates : [];
    const candidates = raw.map((c) => text(c, 220));
    if (!candidates.length || candidates.length > MAX_CANDIDATES || candidates.some((c) => !c)) return NextResponse.json({ error: "Bad 'candidates'" }, { status: 400 });
    // twice the photos: a change of shop asks again. Over the limit the names decide, as without an answer
    if (!(await mayRead(database(), "choice", new Date().toISOString().slice(0, 10), 2 * READS_PER_DAY))) return NextResponse.json({ choice: null });
    return NextResponse.json({ choice: await choose(pack, candidates) });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

export const POST = forApps(post);
export const OPTIONS = preflight;
