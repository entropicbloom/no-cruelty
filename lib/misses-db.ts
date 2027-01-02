// The list of what was not found, in Cloudflare D1 (binding DB). The tables make themselves on the first report.
import { PHOTO_DAYS, PHOTO_MAX, type CodeLink, type Miss, type SentPhoto } from "./misses";

/** The part of D1 used here */
export interface Database {
  prepare(sql: string): { bind(...values: unknown[]): Statement } & Statement;
  batch(statements: Statement[]): Promise<unknown>;
}
interface Statement {
  run(): Promise<unknown>;
  first<T>(): Promise<T | null>;
}

/** Reports taken per day, from everyone together: the address is public, and there is no telling visitors apart */
export const PER_DAY = 500;
/** Lines kept per table; beyond that the rarest and oldest go */
export const MAX_ROWS = 5000;

export const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS codes (key TEXT NOT NULL, shop TEXT NOT NULL, code TEXT NOT NULL, answered INTEGER NOT NULL, first TEXT NOT NULL, last TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (key, shop))",
  "CREATE TABLE IF NOT EXISTS names (key TEXT NOT NULL, shop TEXT NOT NULL, brand TEXT NOT NULL, name TEXT NOT NULL, first TEXT NOT NULL, last TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (key, shop))",
  "CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, n INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, shop TEXT NOT NULL, code TEXT NOT NULL, brand TEXT NOT NULL, name TEXT NOT NULL, number TEXT NOT NULL, image BLOB NOT NULL)",
  "CREATE TABLE IF NOT EXISTS photo_days (day TEXT PRIMARY KEY, n INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS reads (key TEXT PRIMARY KEY, n INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS links (code TEXT NOT NULL, product TEXT NOT NULL, shop TEXT NOT NULL, first TEXT NOT NULL, last TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (code, product, shop))",
  "CREATE TABLE IF NOT EXISTS link_days (day TEXT PRIMARY KEY, n INTEGER NOT NULL)",
];
/** Photos taken per day, from everyone together */
export const PHOTOS_PER_DAY = 20;

/** Make the tables on the first use */
async function withTables<T>(db: Database, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    if (!String(e).includes("no such table")) throw e;
    await db.batch(SCHEMA.map((s) => db.prepare(s)));
    return run();
  }
}

/** The last day whose photos have to go */
export const expired = (today: string) => new Date(Date.parse(today) - PHOTO_DAYS * 86400000).toISOString().slice(0, 10);

/** Delete photos older than PHOTO_DAYS. Cloudflare Pages has no timer, so page requests (middleware.ts), scans and reports do it. */
export async function purgePhotos(db: Database, today: string) {
  await withTables(db, () => db.prepare("DELETE FROM photos WHERE day <= ?1").bind(expired(today)).run());
}

/** Six letters and digits without those easily mixed up: names one photo, says nothing about who sent it */
const newNumber = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");

/** The number of the stored photo; null: the day is full */
export async function savePhoto(db: Database, p: SentPhoto, day: string): Promise<string | null> {
  await purgePhotos(db, day);
  const today = await db.prepare("INSERT INTO photo_days (day, n) VALUES (?1, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1 WHERE n < ?2 RETURNING n").bind(day, PHOTOS_PER_DAY).first<{ n: number }>();
  if (!today) return null;
  const number = newNumber();
  await db.prepare("INSERT INTO photos (day, shop, code, brand, name, number, image) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(day, p.shop, p.code, p.brand, p.name, number, p.image).run();
  // the oldest go first
  await db.prepare("DELETE FROM photos WHERE id IN (SELECT id FROM photos ORDER BY id DESC LIMIT -1 OFFSET ?1)").bind(PHOTO_MAX).run();
  await db.prepare("DELETE FROM photo_days WHERE day < ?1").bind(day).run();
  return number;
}

let purged = "";
/** The same, once a day in each running copy of the site: cheap enough to hang on every page request */
export async function purgeDaily(db: Database, today: string) {
  if (purged === today) return;
  purged = today;
  try {
    await purgePhotos(db, today);
  } catch (e) {
    purged = "";
    throw e;
  }
}

/** false: the day is full */
export async function saveMiss(db: Database, miss: Miss, key: string, day: string): Promise<boolean> {
  await purgePhotos(db, day);
  return withTables(db, () => save(db, miss, key, day));
}

async function save(db: Database, miss: Miss, key: string, day: string): Promise<boolean> {
  const today = await db.prepare("INSERT INTO days (day, n) VALUES (?1, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1 WHERE n < ?2 RETURNING n").bind(day, PER_DAY).first<{ n: number }>();
  if (!today) return false;
  const table = miss.type === "code" ? "codes" : "names";
  if (miss.type === "code")
    await db
      .prepare("INSERT INTO codes (key, shop, code, answered, first, last, n) VALUES (?1, ?2, ?3, ?4, ?5, ?5, 1) ON CONFLICT (key, shop) DO UPDATE SET n = n + 1, last = ?5, code = ?3, answered = ?4")
      .bind(key, miss.shop, miss.code, miss.answered ? 1 : 0, day)
      .run();
  else
    await db
      .prepare("INSERT INTO names (key, shop, brand, name, first, last, n) VALUES (?1, ?2, ?3, ?4, ?5, ?5, 1) ON CONFLICT (key, shop) DO UPDATE SET n = n + 1, last = ?5")
      .bind(key, miss.shop, miss.brand, miss.name, day)
      .run();
  // every time: /datenschutz promises the limit, and reports are few
  await db.prepare(`DELETE FROM ${table} WHERE rowid IN (SELECT rowid FROM ${table} ORDER BY n DESC, last DESC LIMIT -1 OFFSET ?1)`).bind(MAX_ROWS).run();
  await db.prepare("DELETE FROM days WHERE day < ?1").bind(day).run();
  return true;
}

/** A proposed code for an entry. It is only a proposal: nothing reads this table but scripts/misses.py. false: the day is full */
export async function saveLink(db: Database, link: CodeLink, day: string): Promise<boolean> {
  await purgePhotos(db, day);
  return withTables(db, async () => {
    const today = await db.prepare("INSERT INTO link_days (day, n) VALUES (?1, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1 WHERE n < ?2 RETURNING n").bind(day, PER_DAY).first<{ n: number }>();
    if (!today) return false;
    await db
      .prepare("INSERT INTO links (code, product, shop, first, last, n) VALUES (?1, ?2, ?3, ?4, ?4, 1) ON CONFLICT (code, product, shop) DO UPDATE SET n = n + 1, last = ?4")
      .bind(link.code, link.product, link.shop, day)
      .run();
    await db.prepare("DELETE FROM links WHERE rowid IN (SELECT rowid FROM links ORDER BY n DESC, last DESC LIMIT -1 OFFSET ?1)").bind(MAX_ROWS).run();
    await db.prepare("DELETE FROM link_days WHERE day < ?1").bind(day).run();
    return true;
  });
}

/** Photos the model reads per day, for everyone together: what an abuser can cost at most (about 0.018 dollars each) */
export const READS_PER_DAY = 300;

/** One more call of a model today? Without the database, or when it fails or hangs, the answer is yes: the scan goes first. */
export async function mayRead(db: Database | undefined, what: "photo" | "choice", day: string, cap: number): Promise<boolean> {
  if (!db) return true;
  const count = withTables(db, () => db.prepare("INSERT INTO reads (key, n) VALUES (?1, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1 WHERE n < ?2 RETURNING n").bind(`${what}:${day}`, cap).first<{ n: number }>());
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([count.then((row) => !!row), new Promise<boolean>((yes) => (timer = setTimeout(yes, 1500, true)))]);
  } catch (e) {
    console.error(e);
    return true;
  } finally {
    clearTimeout(timer);
  }
}
