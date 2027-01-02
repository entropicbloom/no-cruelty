// What the scanner did not find, so that it can be added later. Nothing about the visitor is in a report: only the
// code or the name on the pack, and the chosen shop. The server adds the day and counts (lib/misses-db.ts).
import { contested, validBarcode } from "./products";

export type Miss =
  /** a barcode no entry has; answered: the name from Open Food Facts led to an entry all the same */
  | { type: "code"; code: string; shop: string; answered: boolean }
  /** a photographed product the search offered no entry for: brand and name as read on the pack, never the photo */
  | { type: "name"; brand: string; name: string; shop: string };

const SHOPS = ["", "migros", "coop", "aldi", "lidl", "denner"];

/** A photo the visitor sends by tapping the button; nothing is sent without that */
export interface SentPhoto {
  /** a JPEG, without metadata */ image: Uint8Array;
  shop: string;
  code: string;
  brand: string;
  name: string;
}
/** How long a sent photo is kept, how many at most, and how large each may be. The texts on the site name the days and the number. */
export const PHOTO_DAYS = 90;
export const PHOTO_MAX = 200;
export const PHOTO_BYTES = 300_000;

/** A JPEG without what stands beside the picture: EXIF (place, device, time), XMP, comments. null: no JPEG.
 *  The browser already sends a freshly drawn picture without them; anybody can send anything, so it is done here again. */
export function stripJpeg(b: Uint8Array): Uint8Array | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const parts = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1], size = (b[i + 2] << 8) | b[i + 3];
    // from the start of scan on the picture itself follows
    if (marker === 0xda) {
      const end = b.lastIndexOf(0xd9);
      if (end < i || b[end - 1] !== 0xff) return null;
      // what some phones append behind the end (a second picture) stays out
      let first = i + 2 + size;
      while (first < end && !(b[first - 1] === 0xff && b[first] === 0xd9)) first++;
      parts.push(b.subarray(i, first + 1));
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      parts.reduce((at, p) => (out.set(p, at), at + p.length), 0);
      return out;
    }
    if (size < 2) return null;
    // APP0 (JFIF) stays, APP1 to APP15 and comments go
    if (!((marker >= 0xe1 && marker <= 0xef) || marker === 0xfe)) parts.push(b.subarray(i, i + 2 + size));
    i += 2 + size;
  }
  return null;
}

/** A sent photo as it arrives at the server, or null */
export function parsePhoto(body: unknown): SentPhoto | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const m = typeof b.image === "string" ? b.image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/) : null;
  if (!m || m[1].length > (PHOTO_BYTES * 4) / 3 + 4) return null;
  let image: Uint8Array | null;
  try {
    image = stripJpeg(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
  if (!image) return null;
  return {
    image,
    shop: typeof b.shop === "string" && SHOPS.includes(b.shop) ? b.shop : "",
    code: (typeof b.code === "string" && b.code.length <= 20 ? codeKey(b.code)?.code : null) ?? "",
    brand: line(b.brand, 40),
    name: line(b.name, 90),
  };
}

/** What one code counts under. Goods sold by weight carry the price in their code (13 digits starting with 2):
 *  the first seven digits name the article, as byBarcode() reads them; 2000000 is a filler and names none. */
export function codeKey(code: string): { key: string; code: string } | null {
  const c = code.replace(/\D/g, "");
  if (!validBarcode(c)) return null;
  const full = c.replace(/^0+/, "");
  const weighed = full.length === 13 && full[0] === "2" && !full.startsWith("2000000");
  return { key: weighed ? full.slice(0, 7) : full, code: full };
}

/** The code as stored, if a visitor may be asked which product it belongs to: it has to name one article. Not the codes
 *  of goods sold by weight and other codes a shop assigns as it likes (13 digits starting with 2, 02 or 04), not the
 *  ones known to carry several products. The 8-digit own codes of a shop name one article each and count. */
export function linkableCode(code: string): string | null {
  const full = codeKey(code)?.code;
  if (!full || full.length < 8 || contested(full)) return null;
  return full.length > 8 && full.length < 14 && /^(2|02|04)/.test(full.padStart(13, "0")) ? null : full;
}

/** «Strichcode ergänzen»: a visitor says this code is on the product that was shown. Nothing else is sent. */
export interface CodeLink {
  code: string;
  /** id of the entry */ product: string;
  shop: string;
}

/** As it arrives at the server, or null. `known`: whether there is an entry with this id */
export function parseLink(body: unknown, known: (id: string) => boolean): CodeLink | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const code = typeof b.code === "string" && b.code.length <= 20 ? linkableCode(b.code) : null;
  if (!code || typeof b.product !== "string" || !known(b.product)) return null;
  return { code, product: b.product, shop: typeof b.shop === "string" && SHOPS.includes(b.shop) ? b.shop : "" };
}

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim().slice(0, max) : "");

/** A report as it arrives at the server, anybody can send anything: only these fields, checked, or null */
export function parseMiss(body: unknown): Miss | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const shop = typeof b.shop === "string" && SHOPS.includes(b.shop) ? b.shop : "";
  if (b.type === "code") {
    const k = typeof b.code === "string" && b.code.length <= 20 ? codeKey(b.code) : null;
    return k && { type: "code", code: k.code, shop, answered: b.answered === true };
  }
  if (b.type === "name") {
    const name = line(b.name, 90);
    return name.length < 3 ? null : { type: "name", brand: line(b.brand, 40), name, shop };
  }
  return null;
}

/** One report per thing and visit: the camera reads a code again and again */
const sent = new Set<string>();

/** Fire and forget: the scan never waits for it, and without a connection it is simply lost */
export function reportMiss(miss: Miss) {
  const id = miss.type === "code" ? codeKey(miss.code)?.key : `${miss.brand}|${miss.name}`.toLowerCase();
  if (!id || sent.has(id)) return;
  sent.add(id);
  try {
    void fetch("/api/miss", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(miss), keepalive: true }).catch(() => {});
  } catch {
    // an old browser without keepalive or fetch: nothing to do
  }
}
