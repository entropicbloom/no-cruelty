// Finds the product on a photographed pack among all known articles of the five shops (data/scan-products.json).
// Pure functions: the index is passed in, so a script can test them.
import { norm, type Grade, type RatingKind, type StoreId } from "./base";

/** One catalog entry with the names and barcodes of all its known articles. Short keys keep the file small. */
export interface ScanProduct {
  id: string;
  /** store */ s: StoreId;
  /** category */ c: string;
  /** label */ l: string;
  /** rating kind */ k: RatingKind;
  g?: Grade;
  p?: number;
  a?: number;
  /** no longer in the shop's listing: no page of its own */ gone?: boolean;
  /** only with `gone`: what it is rated as, note and source, shown on the card */ r?: string;
  t?: string;
  u?: string;
  /** names of its articles */ n?: string[];
  /** barcodes */ e?: string[];
}

/** What was read on the pack. */
export interface PackText {
  barcode?: string | null;
  shop?: string | null;
  brand?: string | null;
  name?: string | null;
  nameDe?: string | null;
  words?: string[];
  labels?: string[];
}

/** Names of articles in the shops' listings that no entry covers (research/other-articles.json) */
export type OtherArticles = Partial<Record<StoreId, string[]>>;

export interface ProductHit {
  product: ScanProduct;
  /** The article name that fitted best */
  article: string;
  /** 0 to 1 */
  score: number;
  /** The brand on the pack is that of the article, or the barcode is */
  brand: boolean;
}

export interface ProductResult {
  by: "barcode" | "name" | null;
  /** Best first, the worse rating first among equals; more than one when the pack text fits several */
  hits: ProductHit[];
  /** The pack fits an article best that has no rating here */
  other?: { store: StoreId; article: string; score: number };
}

/** Check digit of EAN-8, UPC-A and EAN-13. */
export function validBarcode(code: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false;
  const d = [...code].map(Number);
  const check = d.pop()!;
  const sum = d.reverse().reduce((n, x, i) => n + x * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === check;
}

export function byBarcode(index: ScanProduct[], code: string): ScanProduct[] {
  const c = code.replace(/\D/g, "");
  if (!validBarcode(c)) return [];
  const key = c.replace(/^0+/, "");
  const exact = index.filter((p) => p.e?.includes(key));
  if (exact.length) return exact;
  // 13 digits starting with 2: made by the shop for goods sold by weight, the last ones hold the price
  if (key.length === 13 && key[0] === "2") return index.filter((p) => p.e?.some((e) => e.length === 13 && e.startsWith(key.slice(0, 7))));
  return [];
}

/** Spellings and languages that mean the same on Swiss packs. */
const SAME: Record<string, string> = {
  jogurt: "joghurt", yogurt: "joghurt", yoghurt: "joghurt", yogourt: "joghurt", jog: "joghurt",
  huhn: "poulet", hahnchen: "poulet", huhnchen: "poulet", chicken: "poulet", pollo: "poulet",
  pute: "truten", puten: "truten", truthahn: "truten", dinde: "truten",
  biologisch: "bio", organic: "bio", biologique: "bio", biologico: "bio",
  naturel: "nature", natur: "nature", glace: "glace", eis: "glace",
  ei: "eier", eiern: "eier", lait: "milch", latte: "latte", fromage: "kase", formaggio: "kase",
  laktosefrei: "laktosefrei", lactosefree: "laktosefrei", geschn: "geschnitten", tranchen: "geschnitten",
};
const STOP = new Set("und mit aus der die das den im in vom von zum zur fur ohne et de la le du les au aux avec con di e il del della the of with ca g kg ml l cl x stuck portionen ab".split(" "));
/** Lines and marks that make another product: a pack without them is not that product, and the other way round. */
const MARKS = new Set(["bio", "demeter", "knospe", "naturaplan", "naturafarm", "kagfreiland", "vegan", "protein"]);

const tokens = (s: string) => {
  const out = new Set<string>();
  for (const w of norm(s).replace(/\bm (classic|budget)\b/g, "m$1").split(" ")) if (w && !STOP.has(w) && !/^\d/.test(w)) out.add(SAME[w] ?? w);
  return [...out];
};

interface Variant {
  /** null: an article without an entry */ product: ScanProduct | null;
  store: StoreId;
  article: string;
  /** words of the label and of the article */ label: string[];
  own: string[];
}
interface Prepared {
  variants: Variant[];
  idf: Map<string, number>;
}
const cache = new WeakMap<ScanProduct[], Prepared>();
const SHOPS = new Set(["migros", "coop", "aldi", "lidl", "denner"]);
/** An article name of one common word («Poulet») tells little even if the pack shows it: it counts as if it had this much more to say. */
const FULL_NAME = 11;

function prepare(index: ScanProduct[], others: OtherArticles): Prepared {
  let p = cache.get(index);
  if (p) return p;
  const variants: Variant[] = [], count = new Map<string, number>();
  for (const product of index) {
    const label = tokens(product.l);
    for (const article of [product.l, ...(product.n ?? [])]) {
      const own = tokens(article);
      new Set([...label, ...own]).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
      variants.push({ product, store: product.s, article, label, own });
    }
  }
  for (const [store, names] of Object.entries(others) as [StoreId, string[]][])
    for (const article of names) {
      const own = tokens(article);
      own.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
      variants.push({ product: null, store, article, label: [], own });
    }
  p = { variants, idf: new Map([...count].map(([t, n]) => [t, SHOPS.has(t) ? 1.5 : Math.log(1 + variants.length / n)])) };
  cache.set(index, p);
  return p;
}

/** Among equals: what the shop still lists, then the worse rating. */
const byRating = (a: ScanProduct, b: ScanProduct) => Number(!!a.gone) - Number(!!b.gone) || (b.p ?? 0) - (a.p ?? 0);

/** How well a word on the pack fits a word of an article: the same, or one inside the other («erdbeer» in «erdbeerjoghurt»). */
function fit(q: string, t: string): number {
  if (q === t) return 1;
  const [a, b] = q.length < t.length ? [q, t] : [t, q];
  if (a.length < 4 || SHOPS.has(a)) return 0;
  // «Gala» is not «Galak», but «Rinds» is «Rind» and «Rindfleisch» holds it
  if (a.length === 4 && b.length < 7) return b.startsWith(a) && /^(s|n|e|r|en|er)$/.test(b.slice(4)) ? 0.9 : 0;
  if (b.startsWith(a) || b.endsWith(a)) return a.length / b.length > 0.6 ? 0.9 : 0.7;
  if (a.length >= 5 && b.includes(a)) return 0.6;
  // one wrong letter in a long word
  if (a.length >= 6 && b.length - a.length <= 1) {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    let j = 0;
    while (j < a.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    if (i + j >= a.length - 1) return 0.8;
  }
  return 0;
}

export function byName(index: ScanProduct[], others: OtherArticles, pack: PackText, max = 6): { hits: ProductHit[]; other?: ProductResult["other"] } {
  const { variants, idf } = prepare(index, others);
  // words of the pack with their weight: the brand and the name say most
  const weight = new Map<string, number>();
  const add = (s: string | null | undefined, w: number) => {
    const toks = tokens(s ?? "");
    // «Fair Milk» on the pack, «Fairmilk» in the listing
    const joined = toks.slice(1).map((t, i) => toks[i] + t).filter((t) => idf.has(t));
    for (const t of [...toks, ...joined]) weight.set(t, Math.max(weight.get(t) ?? 0, w));
  };
  add(pack.brand, 1);
  add(pack.name, 1);
  add(pack.nameDe, 0.7);
  for (const w of pack.words ?? []) add(w, 0.4);
  if (!tokens(`${pack.brand ?? ""} ${pack.name ?? ""} ${pack.nameDe ?? ""}`).length) return { hits: [] };
  for (const w of pack.labels ?? []) add(w, 0.2);

  // per word of the pack: the words of the catalog it fits
  const fits = new Map<string, [string, number][]>(); // catalog word -> [pack word, fit]
  const german = new Set([...tokens(pack.nameDe ?? ""), ...tokens(pack.brand ?? "")]);
  const hasGerman = tokens(pack.nameDe ?? "").length > 0;
  const isGerman = (q: string) => [...german].some((g) => fit(q, g));
  let total = 0;
  for (const [q, w] of weight) {
    let rarest = 0;
    for (const [t, n] of idf) {
      const f = fit(q, t);
      if (!f) continue;
      rarest = Math.max(rarest, f * n);
      (fits.get(t) ?? fits.set(t, []).get(t)!).push([q, f]);
    }
    // a word no article has says nothing; one that is not in the German name may be its translation and counts half
    total += (hasGerman && !isGerman(q) ? 0.5 : 1) * w * rarest;
  }
  if (!total) return { hits: [] };
  const brand = tokens(pack.brand ?? "").filter((t) => fits.has(t));
  const covered = (toks: string[]) => {
    let all = 0, hit = 0;
    for (const t of toks) {
      const n = idf.get(t)!;
      all += n;
      hit += n * Math.max(0, ...(fits.get(t) ?? []).map(([, f]) => f));
    }
    return hit / Math.max(all, FULL_NAME);
  };
  const byProduct = new Map<string, ProductHit>();
  let other: ProductResult["other"];
  const packWords = new Set(weight.keys());
  for (const v of variants) {
    const toks = [...new Set([...v.label, ...v.own])];
    const got = new Map<string, number>();
    for (const t of toks) for (const [q, f] of fits.get(t) ?? []) got.set(q, Math.max(got.get(q) ?? 0, f * idf.get(t)!));
    if (!got.size) continue;
    let sum = 0;
    for (const [q, x] of got) sum += weight.get(q)! * x;
    // how much of the pack the article explains, and how much of the article the pack shows
    let score = 0.55 * Math.min(1, sum / total) + 0.45 * Math.max(covered(v.own), 0.9 * covered(toks));
    const hasBrand = brand.some((b) => toks.some((t) => fit(b, t)));
    // shops sell one product under several own brands, and their lists often leave the brand out
    if (brand.length && !hasBrand) score *= pack.shop === v.store ? 0.88 : 0.7;
    if (pack.shop && pack.shop !== v.store) score *= 0.8;
    for (const m of MARKS) if (packWords.has(m) !== toks.includes(m)) score *= m === "bio" ? 0.8 : 0.9;
    // the pack shows every word of a telling name, brand included: that is enough, whatever else it says
    const sameMarks = [...MARKS].every((m) => packWords.has(m) === toks.includes(m));
    if (sameMarks && hasBrand && pack.shop === v.store && v.own.length > 1 && v.own.reduce((n, t) => n + idf.get(t)!, 0) >= 7 && v.own.every((t) => fits.get(t)?.some(([, f]) => f >= 0.9)))
      score = Math.max(score, 0.5);
    if (!v.product) {
      if (!other || score > other.score) other = { store: v.store, article: v.article, score };
      continue;
    }
    const old = byProduct.get(v.product.id);
    if (!old || score > old.score) byProduct.set(v.product.id, { product: v.product, article: v.article, score, brand: hasBrand });
  }
  return { hits: [...byProduct.values()].sort((a, b) => Math.round(50 * (b.score - a.score)) || byRating(a.product, b.product)).slice(0, max), other };
}

/** Below this the pack text fits no known article well enough. */
const MIN_SCORE = 0.45;

/** The product on the pack: by its barcode if that is known, else by what the pack says. */
export function findProducts(index: ScanProduct[], others: OtherArticles, pack: PackText): ProductResult {
  const code = pack.barcode ? byBarcode(index, pack.barcode) : [];
  if (code.length) {
    // the same barcode in several shops: the one the pack names first
    const hits = code.map((product) => ({ product, article: product.l, score: 1, brand: true }));
    hits.sort((a, b) => Number(b.product.s === pack.shop) - Number(a.product.s === pack.shop) || byRating(a.product, b.product));
    return { by: "barcode", hits };
  }
  const { hits, other } = byName(index, others, pack);
  const best = hits[0]?.score ?? 0;
  // an unrated article fits clearly better: name that one, and rated ones only if they come close
  const unrated = other && other.score >= MIN_SCORE && other.score > best * 1.04 ? other : undefined;
  if (best < MIN_SCORE && !unrated) return { by: null, hits: [] };
  const min = Math.max(MIN_SCORE, unrated ? unrated.score * 0.85 : best * 0.8);
  return { by: "name", hits: hits.filter((h) => h.score >= min), other: unrated };
}
