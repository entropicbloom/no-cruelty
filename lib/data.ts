// The product data of the scanner and the search. In the app a newer copy from the server stands in for the one built in (lib/app-data.ts).
import { CATEGORIES, STORES } from "./base";
import type { OtherArticles, ScanProduct } from "./products";

// asked of process.env right here, so that the website's build leaves the app's part out
const stored = async (name: string) => (process.env.NEXT_PUBLIC_APP ? (await import("./app-data")).stored(name) : undefined);
/** An older app cannot show a shop or group added since: such entries are left out */
const known = (all: ScanProduct[]) => all.filter((p) => STORES.some((s) => s.id === p.s) && CATEGORIES.some((c) => c.id === p.c));

export async function loadProducts(): Promise<ScanProduct[]> {
  const newer = await stored("scan-products.json");
  return newer ? known(JSON.parse(newer)) : ((await import("@/data/scan-products.json")).default as unknown as ScanProduct[]);
}
export async function loadOthers(): Promise<OtherArticles> {
  const newer = await stored("scan-others.json");
  return newer ? JSON.parse(newer) : ((await import("@/data/scan-others.json")).default as OtherArticles);
}
/** One part of the barcode names (public/strichcodes), null when it cannot be loaded */
export async function codeNames(part: string): Promise<Record<string, [string, string, 1?]> | null> {
  const newer = await stored(`strichcodes/${part}.json`);
  if (newer) return JSON.parse(newer);
  const res = await fetch(`/strichcodes/${part}.json`);
  return res.ok ? res.json() : null;
}
