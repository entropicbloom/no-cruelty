import { NextRequest } from "next/server";
import ids from "@/data/product-ids.json";
import { database, done, read } from "@/lib/miss-route";
import { parseLink } from "@/lib/misses";
import { saveLink } from "@/lib/misses-db";

export const runtime = "edge";

const known = new Set<string>(ids);

/** Takes a barcode a visitor says belongs to a product. 204 only when it is stored: the page says thank you on that alone. */
export async function POST(req: NextRequest) {
  const got = await read(req, 500);
  if ("refused" in got) return got.refused;
  const link = parseLink(got.body, (id) => known.has(id));
  if (!link) return done(400);
  const db = database();
  if (!db) return done(503);
  try {
    return done((await saveLink(db, link, new Date().toISOString().slice(0, 10))) ? 204 : 429);
  } catch (e) {
    console.error(e);
    return done(500);
  }
}
