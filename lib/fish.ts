// Fish has no welfare value. What the app says instead, and which other fish it names. Pure, tested in scripts/test_products.mjs.
import type { ScanProduct } from "./products";

const plain = (s: string) => s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
const KINDS: [string, RegExp][] = [["Lachs", /lachs|salmon|saumon/], ["Forelle", /forelle/], ["Dorade", /dorade/], ["Wolfsbarsch", /wolfsbarsch/]];
/** Another kind of fish with such a word in its name, or caught wild */
const NOT = /lachsforelle|seelachs|wildlachs|konigslachs|sockeye|kenai|keta|\bmsc\b/;
/** Shrimp, mussels and dishes: a fillet is no substitute for them */
const OTHER_THING = /crevette|garnele|shrimp|prawn|muschel|meeresfr|knusperli|stabchen|paniert|backteig|balls\b|brickteig|mit kernen|terrine|spiess|platte|salat|cocktail|rogen|caviar|tarama|trio/;
const SMOKED = /rauch|flamm|graved|stremel/;

export type FishKind = Pick<ScanProduct, "id" | "s" | "c" | "l" | "k" | "f" | "w" | "n" | "o" | "v" | "gone">;
const kindOf = (name: string) => (NOT.test(plain(name)) ? null : KINDS.find(([, r]) => r.test(plain(name)))?.[0] ?? null);

/** Fish and seafood never have a value: no circle, not even one with a «?» */
export const isFish = (p: { c: string; f?: string; w?: string; m?: string; p?: number | null }) => !!p.f || !!p.w || p.c === "fish_seafood" || (p.m === "fish" && p.p == null);

export interface OtherFish<T> { product: T; /** not the same kind of fish */ other: boolean }
/**
 * For farmed fish without both signs, and for fish nothing is known about: one for which both are prescribed for certain (user, 2026-12-31).
 * First the same fish in the same shop, smoked for smoked, then in another shop, then the same fish in another form; for farmed fish at last
 * another kind of fish in the same shop. One sign against the other says nothing about which is better, so nothing else is ever named.
 */
export function fishWithBoth<T extends FishKind>(index: T[], p: T, article = p.l): OtherFish<T> | null {
  if (p.c !== "fish_seafood" || p.w || p.f === "++" || (!p.f && p.k !== "none")) return null;
  const words = plain(`${article} ${p.l}`);
  if (OTHER_THING.test(words) || (!p.f && NOT.test(words))) return null;
  const kind = kindOf(article) ?? (NOT.test(plain(article)) ? null : kindOf(p.l)), smoked = SMOKED.test(words);
  const both = index.filter((x) => x.f === "++" && x.v && !x.gone && x.c === "fish_seafood" && x.id !== p.id && !OTHER_THING.test(plain(x.l)));
  const form = (x: T) => [x.l, ...(x.n ?? [])].some((n) => SMOKED.test(plain(n)) === smoked);
  const same = kind ? both.filter((x) => kindOf(x.l) === kind) : [];
  const named = (x: T) => SMOKED.test(plain(x.l)) === smoked && form(x);
  const hit = same.find((x) => x.s === p.s && named(x)) ?? same.find((x) => x.s === p.s && form(x)) ?? same.find(named) ?? same.find(form) ?? same.find((x) => x.s === p.s);
  if (hit) return { product: hit, other: false };
  // an entry that also holds shrimp does not say what is in the hand
  const far = p.f && !p.o?.includes("crevetten") ? both.find((x) => x.s === p.s && form(x)) : undefined;
  return far ? { product: far, other: true } : null;
}
