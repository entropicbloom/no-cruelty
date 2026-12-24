// «Höherer Wert»: a product with a clearly higher value of the same kind in the same shop, for the card of a scanned one.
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
  /\b(tiefgekuhlt|tk)\b/, /\bchinoise\b/, /\b(\w*hackfleisch|gehacktes|tatar|tartar)\b/, /\bkondensmilch\b/, /\bricotta\b/, /\bmascarpone\b/, /\bflan\b/, /pulver\b/, /\bkos(ch|h)er\b/, /ohne zucker|zuckerfrei|sans sucre|sugar free/,
];
const CREAM = /rahm\b/;
/** Nothing compares with these */
const OFFAL = /zunge|zungli|leber(?!kas)|herz(?!og|haft)|niere|magen|kutteln|innereien|knochen/;
/** An entry can hold several articles: what the scanned one's own name says about the animal counts */
const ANIMALS: [RegExp, string][] = [
  [/poulet|huhn|hahnchen|chicken|geflugel|pollo|volaille/, "chicken"], [/trute|pute|dinde|turkey/, "turkey"], [/rind|beef|boeuf|manzo/, "beef"], [/kalb|veau|vitello/, "veal"],
  [/schwein|pork|porc|maiale/, "pork"], [/\bthon\b|tonno|thunfisch|tuna|lachs|saumon|salmon|crevett|fisch|\bmsc\b/, "fish"],
];
const MEATLESS = /margherita|vegi\b|vegetar|verdur|formaggi|gemuse|spinat|ricotta/;
/** One wants these or not: a plain one goes first */
const FLAVOUR = /zwiebel|mocca|mokka|knoblauch|paprika|truffel|curry|chili|krauter/;
/** Words that say nothing about the kind */
const PLAIN = new Set("bio migros coop aldi lidl denner classic naturaplan naturafarm prix garantie budget qualite suisse schweiz schweizer region aus der die und mit von in g ca stuck ip".split(" "));

const words = (s: string) => norm(s).split(" ").filter((w) => w.length > 2 && !PLAIN.has(w) && !/^\d/.test(w));
const ownSorts = new Map(CATEGORIES.map((c) => [c.id, new Set((c.sorts ?? []).map((s) => s.id))]));
/** Shown to be sold in every branch now (`v`), and with a proven value */
const offered = (p: ScanProduct) => !!p.v && !p.gone && p.k !== "estimate" && p.k !== "none" && p.k !== "plant" && p.p != null && !/^Aus der Region\b/.test(p.l);

function sameKind(a: ScanProduct, b: ScanProduct, article: string): boolean {
  if (a.c !== b.c) return false;
  // meat for meat of the same animals, meatless for meatless
  // («other»: game, horse, duck, gelatine ... which one is not said)
  if (!a.m || !b.m || /other/.test(a.m + b.m) || (a.m === "-") !== (b.m === "-")) return false;
  // who buys pork may get a salami with beef in it, not the other way round
  const meats = a.m.split(" "), fits = (x: string) => meats.includes(x) || (x === "beef" && meats.includes("pork") && a.c === "charcuterie");
  if (!b.m.split(" ").every(fits)) return false;
  const said = norm(article), named = ANIMALS.filter(([re]) => re.test(said)).map(([, m]) => m);
  if (named.length && a.m !== "-" && !b.m.split(" ").some((x) => named.includes(x))) return false;
  if (!named.length && a.m !== "-" && MEATLESS.test(said)) return false;
  if (a.c === "eggs") return !!a.o?.includes("gekochte-eier") === !!b.o?.includes("gekochte-eier");
  if (a.c === "milk" && CREAM.test(norm(`${a.l} ${article}`)) !== CREAM.test(norm(b.l))) return false;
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
  /** the scanned value is a minimum or our assignment: the other one has a higher value, but is not proven to be better */ assumed: boolean;
}

/** The better one to show, null when there is none. article: the name the scan found, tells the closest among several. */
export function betterOption(index: ScanProduct[], product: ScanProduct, article = product.l): Better | null {
  // Fish has no score or another scale. Baby food depends on the age. An organic product whose origin nobody states may well be
  // better than what it is compared with; so may a minimum: then what the STS once gave the label itself (`q`) must be topped too.
  if (product.p == null || ["none", "plant"].includes(product.k) || product.c === "baby") return null;
  const assumed = product.k === "estimate" || product.k === "floor", mine = Math.max(welfareScore(product.p), product.q ?? 0), asked = norm(`${product.l} ${article}`);
  if (OFFAL.test(asked)) return null;
  if (product.k === "estimate" && /\bbio\b|\borganic\b/.test(asked)) return null;
  const needs = NEEDS.map((re) => re.test(asked)), needed = needs.some(Boolean);
  /** Its articles that have what the scanned one has, and nothing special beyond */
  const articles = (p: ScanProduct) => [p.l, ...(p.n ?? [])].filter((n) => !/Aus der Region/.test(n) && NEEDS.every((re, i) => (needs[i] ? re.test(norm(`${p.l} ${n}`)) : !re.test(norm(p.l)) && !re.test(norm(n)))));
  const said = words(`${product.l} ${article}`);
  const same = (x: string, y: string) => x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x) || x.endsWith(y) || y.endsWith(x)));
  const alike = (n: string) => said.filter((w) => words(n).some((x) => same(w, x))).length;
  const found = index
    .filter((p) => p.s === product.s && p.id !== product.id && offered(p) && welfareScore(p.p!) >= mine + GAIN && sameKind(product, p, article))
    .map((p) => {
      const best = articles(p).map((n) => ({ n, like: alike(n) })).sort((a, b) => b.like - a.like)[0];
      return best && { p, value: welfareScore(p.p!), like: best.like, name: needed ? best.n : p.l };
    })
    .filter((x): x is NonNullable<typeof x> => !!x && (!MIXED.has(product.c) || x.like > 0));
  const top = Math.max(...found.map((x) => x.value));
  const odd = (x: { p: ScanProduct }) => Number(FLAVOUR.test(norm(x.p.l)) && !FLAVOUR.test(asked));
  // near the best a plain one, the one most like it, then the higher value; among equals the one with a photo
  const [first] = found.filter((x) => x.value >= top - 12).sort((a, b) => odd(a) - odd(b) || b.like - a.like || b.value - a.value || Number(!!b.p.i) - Number(!!a.p.i) || a.p.l.localeCompare(b.p.l, "de"));
  return first ? { product: first.p, name: first.name, assumed } : null;
}
