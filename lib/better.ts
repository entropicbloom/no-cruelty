// «Besser bei Coop»: a clearly better product of the same kind in the same shop, for the card of a scanned one.
// Pure, tested in scripts/test_products.mjs. It is advice: rather none than a crooked one, so everything unknown means none.
import { CATEGORIES, norm, welfareScore } from "./base";
import type { ScanProduct } from "./products";

/** Points out of 100 that make a difference worth a suggestion */
export const GAIN = 10;
/** Groups that are one kind of product as a whole: a chicken breast for a chicken breast */
const ONE_KIND = new Set(["beef", "veal", "pork", "chicken", "turkey", "lamb", "mayonnaise"]);
/** Groups with sorts that hold many things («Weichkäse», «Gebäck»): the names must share a word too */
const MIXED = new Set(["cheese", "bakery", "ready_meal", "snack", "asia", "soup_sauce", "sweets", "chocolate", "breaded"]);
/** What someone needs or chose on purpose, and uses that differ: both must have it or neither */
const NEEDS = [
  /\b(laktosefrei\w*|lactose|aha|free from)\b/, /\bglutenfrei\w*\b/, /\b(high )?protein\b/, /\b(ziege\w*|geiss\w*|schaf\w*|buffel\w*|bufala)\b/, /\bvega(n|ne|nes)\b/,
  /\b(tiefgekuhlt|tk)\b/, /\bchinoise\b/, /\b(\w*hackfleisch|gehacktes|tatar|tartar)\b/, /(zunge|zungli|leber|herz|niere|kutteln|innereien|knochen)/, /\bkondensmilch\b/, /\bricotta\b/, /\bmascarpone\b/, /\bflan\b/, /pulver\b/,
];
const CREAM = /rahm\b/;
/** Words that say nothing about the kind */
const PLAIN = new Set("bio migros coop aldi lidl denner classic naturaplan naturafarm prix garantie budget qualite suisse schweiz schweizer region aus der die und mit von in g ca stuck ip".split(" "));

const words = (s: string) => norm(s).split(" ").filter((w) => w.length > 2 && !PLAIN.has(w) && !/^\d/.test(w));
const ownSorts = new Map(CATEGORIES.map((c) => [c.id, new Set((c.sorts ?? []).map((s) => s.id))]));
/** Shown to be sold in every branch now (`v`), and with a proven value */
const offered = (p: ScanProduct) => !!p.v && !p.gone && p.k !== "estimate" && p.k !== "none" && p.k !== "plant" && p.p != null && !/^Aus der Region\b/.test(p.l);

function sameKind(a: ScanProduct, b: ScanProduct): boolean {
  if (a.c !== b.c) return false;
  // meat for meat of the same animals, meatless for meatless
  // («other»: game, horse, duck, gelatine ... which one is not said)
  if (!a.m || !b.m || /other/.test(a.m + b.m) || (a.m === "-") !== (b.m === "-")) return false;
  const meats = a.m.split(" ");
  if (!b.m.split(" ").every((x) => meats.includes(x))) return false;
  if (a.c === "eggs") return !!a.o?.includes("gekochte-eier") === !!b.o?.includes("gekochte-eier");
  if (a.c === "milk" && CREAM.test(norm(a.l)) !== CREAM.test(norm(b.l))) return false;
  const own = ownSorts.get(a.c)!, sorts = (p: ScanProduct) => (p.o ?? []).filter((s) => own.has(s));
  if (ONE_KIND.has(a.c)) return !(a.o ?? []).length === !(b.o ?? []).length && (a.o ?? []).every((s) => b.o?.includes(s));
  // ice cream on a stick is no tub
  if (a.c === "ice_cream" && !sorts(b).every((s) => a.o?.includes(s))) return false;
  // all its sorts: a goat's cheese to spread is not any cheese to spread
  return sorts(a).length > 0 && sorts(a).every((s) => b.o?.includes(s));
}

export interface Better {
  product: ScanProduct;
  /** the article to name, the entry's own name unless a need decides */ name: string;
  /** the scanned value is only an assumption: the other one is better proven, not proven to be better */ assumed: boolean;
}

/** The better one to show, null when there is none. article: the name the scan found, tells the closest among several. */
export function betterOption(index: ScanProduct[], product: ScanProduct, article = product.l): Better | null {
  // Fish has no score or another scale. Baby food depends on the age. A minimum may in truth be better than what it is compared with,
  // and so may an organic product whose origin nobody states.
  if (product.p == null || ["none", "plant", "floor"].includes(product.k) || product.c === "baby") return null;
  const assumed = product.k === "estimate", mine = welfareScore(product.p), asked = norm(`${product.l} ${article}`);
  if (assumed && /\bbio\b|\borganic\b/.test(asked)) return null;
  const needs = NEEDS.map((re) => re.test(asked)), needed = needs.some(Boolean);
  /** Its articles that have what the scanned one has, and nothing special beyond */
  const articles = (p: ScanProduct) => [p.l, ...(p.n ?? [])].filter((n) => !/Aus der Region/.test(n) && NEEDS.every((re, i) => (needs[i] ? re.test(norm(`${p.l} ${n}`)) : !re.test(norm(p.l)) && !re.test(norm(n)))));
  const said = words(`${product.l} ${article}`);
  const same = (x: string, y: string) => x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x) || x.endsWith(y) || y.endsWith(x)));
  const alike = (n: string) => said.filter((w) => words(n).some((x) => same(w, x))).length;
  const found = index
    .filter((p) => p.s === product.s && p.id !== product.id && offered(p) && welfareScore(p.p!) >= mine + GAIN && sameKind(product, p))
    .map((p) => {
      const best = articles(p).map((n) => ({ n, like: alike(n) })).sort((a, b) => b.like - a.like)[0];
      return best && { p, value: welfareScore(p.p!), like: best.like, name: needed ? best.n : p.l };
    })
    .filter((x): x is NonNullable<typeof x> => !!x && (!MIXED.has(product.c) || x.like > 0));
  const top = Math.max(...found.map((x) => x.value));
  // near the best the one most like it, then the higher value
  const [first] = found.filter((x) => x.value >= top - 12).sort((a, b) => b.like - a.like || b.value - a.value || a.p.l.localeCompare(b.p.l, "de"));
  return first ? { product: first.p, name: first.name, assumed } : null;
}
