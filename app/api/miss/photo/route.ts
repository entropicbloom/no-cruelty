import { NextRequest } from "next/server";
import { database, done, read, forApps, preflight } from "@/lib/miss-route";
import { PHOTO_BYTES, parsePhoto } from "@/lib/misses";
import { savePhoto } from "@/lib/misses-db";

export const runtime = "edge";

/** Takes a photo the visitor chose to send. { number } only when it is stored: the page says thank you on that alone. */
async function post(req: NextRequest) {
  const got = await read(req, (PHOTO_BYTES * 4) / 3 + 2000);
  if ("refused" in got) return got.refused;
  const photo = parsePhoto(got.body);
  if (!photo) return done(400);
  const db = database();
  if (!db) return done(503);
  try {
    const number = await savePhoto(db, photo, new Date().toISOString().slice(0, 10));
    return number ? Response.json({ number }) : done(429);
  } catch (e) {
    console.error(e);
    return done(500);
  }
}

export const POST = forApps(post);
export const OPTIONS = preflight;
