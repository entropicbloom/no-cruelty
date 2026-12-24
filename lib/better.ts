// «Besser bei Coop»: a clearly better product of the same kind in the same shop, for the card of a scanned one.
// Pure, tested in scripts/test_products.mjs. It is advice, so only proven values count and the kind must really fit.
import { CATEGORIES, norm, welfareScore } from "./base";
import type { ScanProduct } from "./products";

/** Points out of 100 that make a difference worth a suggestion */
export const GAIN = 10;
/** Groups that are one kind of product as a whole: a chicken breast for a chicken breast */
const ONE_KIND = new Set(["beef", "veal", "pork", "chicken", "turkey", "lamb", "mayonnaise"]);
/** Groups with sorts that hold many things («Weichkäse», «Gebäck»): the names must share a word too */
const MIXED = new Set(["cheese", "bakery", "ready_meal", "snack", "asia", "soup_sauce", "sweets", "chocolate", "breaded", "baby"]);
/** What someone needs or chose on purpose: the other one must have it too */
const NEEDS = [/\b(laktosefrei\w*|lactose|aha|free from)\b/, /\bglutenfrei\w*\b/, /\b(high )?protein\b/, /\b(ziege\w*|geiss\w*|schaf\w*|buffel\w*|bufala)\b/, /\bvega(n|ne|nes)\b/, /\b(tiefgekuhlt|tk)\b/, /\b(fondue chinoise|chinoise)\b/, /\b(hackfleisch|gehacktes)\b/];
/** Words that say nothing about the kind */
const PLAIN = new Set("bio migros coop aldi lidl denner classic naturaplan naturafarm prix garantie budget qualite suisse schweiz schweizer region aus der die und mit von in g ca stuck ip".split(" "));

const text = (p: ScanProduct) => norm(`${p.l} ${(p.n ?? []).join(" ")}`);
const words = (s: string) => norm(s).split(" ").filter((w) => w.length > 2 && !PLAIN.has(w) && !/^\d/.test(w));
const proven = (p: ScanProduct) => !p.gone && p.k !== "estimate" && p.k !== "none" && p.k !== "plant" && (p.p ?? p.a) != null;
const ownSorts = new Map(CATEGORIES.map((c) => [c.id, new Set((c.sorts ?? []).map((s) => s.id))]));
const regional = (p: ScanProduct) => /^Aus der Region\b/.test(p.l);

function sameKind(a: ScanProduct, b: ScanProduct): boolean {
  if (a.c !== b.c) return false;
  if (a.c === "eggs") return !!a.o?.includes("gekochte-eier") === !!b.o?.includes("gekochte-eier");
  const own = ownSorts.get(a.c)!, sorts = (p: ScanProduct) => (p.o ?? []).filter((s) => own.has(s));
  if (ONE_KIND.has(a.c)) return !(a.o ?? []).length === !(b.o ?? []).length && (a.o ?? []).every((s) => b.o?.includes(s));
  // ice cream on a stick is no tub
  if (a.c === "ice_cream" && !sorts(b).every((s) => a.o?.includes(s))) return false;
  // all its sorts: a goat's cheese to spread is not any cheese to spread
  return sorts(a).length > 0 && sorts(a).every((s) => b.o?.includes(s));
}

/** The better one to show, null when there is none. article: the name the scan found, tells the closest among several. */
export function betterOption(index: ScanProduct[], product: ScanProduct, article = product.l): ScanProduct | null {
  // farmed fish has a scale of its own, wild fish and unrated products none: nothing to compare
  if (product.k === "none" || product.k === "plant" || product.p == null) return null;
  const mine = welfareScore(product.p), needs = NEEDS.map((re) => re.test(norm(`${product.l} ${article}`)));
  const found = index.filter((p) => p.s === product.s && p.id !== product.id && proven(p) && p.p != null && welfareScore(p.p) >= mine + GAIN && sameKind(product, p) && NEEDS.every((re, i) => re.test(needs[i] ? text(p) : norm(p.l)) === needs[i]));
  const value = (p: ScanProduct) => welfareScore(p.p!);
  const said = words(`${product.l} ${article}`);
  const same = (x: string, y: string) => x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x) || x.endsWith(y) || y.endsWith(x)));
  const alike = (p: ScanProduct) => Math.max(...[p.l, ...(p.n ?? [])].map((n) => said.filter((w) => words(n).some((x) => same(w, x))).length));
  const fitting = MIXED.has(product.c) ? found.filter((p) => alike(p) > 0) : found;
  const top = Math.max(...fitting.map(value));
  // near the best the one most like it, then the higher value; what only some branches sell last
  return fitting.filter((p) => value(p) >= top - 12).sort((a, b) => Number(regional(a)) - Number(regional(b)) || alike(b) - alike(a) || value(b) - value(a) || a.l.localeCompare(b.l, "de"))[0] ?? null;
}
