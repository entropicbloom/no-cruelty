import { NextRequest } from "next/server";
import { database, done, read, forApps, preflight } from "@/lib/miss-route";
import { codeKey, parseMiss } from "@/lib/misses";
import { saveMiss } from "@/lib/misses-db";

export const runtime = "edge";

/** Takes reports of what the scanner did not find. It only writes: nothing stored is ever answered. */
async function post(req: NextRequest) {
  const got = await read(req, 2000);
  if ("refused" in got) return got.refused;
  const miss = parseMiss(got.body);
  if (!miss) return done(400);
  const db = database();
  if (!db) return done();
  const key = miss.type === "code" ? codeKey(miss.code)!.key : `${miss.brand}|${miss.name}`.toLowerCase();
  try {
    return done((await saveMiss(db, miss, key, new Date().toISOString().slice(0, 10))) ? 204 : 429);
  } catch (e) {
    console.error(e);
    return done();
  }
}

export const POST = forApps(post);
export const OPTIONS = preflight;
