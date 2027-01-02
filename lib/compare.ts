// Where a product stands among those of its narrow kind in the same shop: salami with salami, not with ham.
// Pure, used by the ranking pages, the scanner and the search; tested in scripts/test_products.mjs.
import { STORES, getView, named, norm, welfareScore, type Grade, type RatingKind, type StoreId, titleOf } from "./base";

/** Rated entries a kind needs in a shop; below that the group is taken, and the card says so */
export const MIN_KIND = 3;
/** Their sorts say how the hens live, or that milk is free of lactose: no kind of product, and comparing within them would hide the difference */
const NO_KIND = new Set(["freilandeier", "bodenhaltung", "laktosefreie-milch"]);

/** What the comparison reads: an entry of the scan index has these short keys, `short()` makes them from a catalog entry */
export interface Rated {
  id: string;
  s: StoreId;
  c: string;
  l: string;
  k: RatingKind;
  p?: number | null;
  o?: string[];
  gone?: boolean;
}
export const short = (i: { id: string; store: StoreId; category: string; label: string; kind: RatingKind; points?: number | null; sorts?: string[] }): Rated => ({ id: i.id, s: i.store, c: i.category, l: i.label, k: i.kind, p: i.points, o: i.sorts });

/** A value the STS gave to its label or to the law it meets, not our assignment */
export const proven = (x: Rated) => !x.gone && x.p != null && !["none", "plant", "fish", "estimate"].includes(x.k);

export interface Standing {
  /** page of the kind: /<shop>/<id> */ view: string;
  name: string;
  /** the group, because the narrow kind has too few rated entries: its name */ few?: string;
  /** rated entries compared with */ of: number;
  /** how many of them have a higher value */ higher: number;
  /** all their values, 0 to 100 */ values: number[];
  /** the value itself is only a minimum */ floor?: boolean;
  /** how many of the others are only minimums that do not lie above it: they may be higher in truth */ open: number;
}

/** The kinds of a product, narrow ones only */
export const kindsOf = (x: Pick<Rated, "o">) => (x.o ?? []).filter((s) => !NO_KIND.has(s) && getView(s));

/** The article of an entry that is of this kind («Bio Reibkäse Gruyère» of «Migros Bio Gruyère»), where the entry's name does not say it */
export const articleFor = (view: string, label: string, articles: string[]) => (named(view, label) ? label : (articles.find((n) => titleOf(n, label) === n && named(view, n)) ?? label));

/** The page a product is shown on: its narrow kind, else the group. article: the name on the pack, where an entry holds several kinds. */
export function pageOf(x: Pick<Rated, "o" | "c" | "l">, article = x.l): string {
  const all = kindsOf(x);
  return all.find((s) => named(s, article)) ?? all[0] ?? x.c;
}
/** The one page of a product (app/produkt): value, alternative, comparison, reasons. Lists, search and scan lead there. */
export const linkTo = (x: { id: string }) => `/produkt?id=${x.id}`;

/** What a suggestion shows: name, value and what to look for on the shelf */
export interface Offer {
  href: string;
  name: string;
  /** the label whose sign the pack is known to carry, for its logo */ label: string;
  /** the entry, where one article of it is named that does not say so */ of?: string;
  /** another shop, where the own one has nothing */ shop?: string;
  g?: Grade | null;
  p?: number | null;
  k?: RatingKind;
  img?: [string, number, number, string];
}
// one article of an entry is meant («laktosefrei»): the photo may show another, and the entry's name stands below
export const offerOf = ({ product: b, name }: { product: Rated & { g?: Grade; i?: Offer["img"]; lg?: string }; name: string }, article = ""): Offer => {
  name = titleOf(name, b.l);
  // the scanned product may have the very same name («Rindshackfleisch»): then the entry's name comes first
  const twin = norm(name) === norm(article) && name !== b.l;
  // «Migros Hackfleisch gemischt» of «IP-SUISSE Hackfleisch gemischt» says nothing more: the entry's name is enough
  const has = new Set(norm(b.l).split(" "));
  if (!twin && norm(name).split(" ").every((w) => has.has(w) || STORES.some((s) => s.id === w))) name = b.l;
  const known = name === b.l || b.i?.[3] === name;
  return { href: linkTo(b), name: twin ? b.l : name, label: b.lg ?? "", of: twin ? name : name === b.l || norm(name).split(" ")[0] === norm(b.l).split(" ")[0] ? undefined : b.l, g: b.g, p: b.p, k: b.k, img: known ? b.i : undefined };
};

/** Null when there is nothing honest to say: no value, or too few rated ones even in the group. */
export function standing(index: Rated[], x: Rated, article = x.l): Standing | null {
  if (x.p == null || ["none", "plant", "fish"].includes(x.k)) return null;
  const mine = welfareScore(x.p);
  const boiled = x.o?.includes("gekochte-eier");
  const shop = index.filter((y) => y.s === x.s && proven(y));
  const make = (view: string, list: Rated[], few?: string): Standing => ({
    view, name: getView(view)!.name, few, of: list.length,
    higher: list.filter((y) => welfareScore(y.p!) > mine).length,
    floor: x.k === "floor",
    open: list.filter((y) => y.id !== x.id && y.k === "floor" && welfareScore(y.p!) <= mine).length,
    values: [...new Set(list.map((y) => welfareScore(y.p!)))].sort((a, b) => a - b),
  });
  const pools = kindsOf(x).map((s) => ({ s, list: shop.filter((y) => y.o?.includes(s)) }));
  const said = pools.filter(({ s }) => named(s, article));
  // the narrowest one the name speaks of: Greek yoghurt before yoghurt
  const pick = (ps: typeof pools) => ps.filter((q) => q.list.length >= MIN_KIND).sort((a, b) => a.list.length - b.list.length)[0];
  const best = pick(said) ?? pick(pools);
  if (best) return make(best.s, best.list);
  const group = shop.filter((y) => y.c === x.c && (x.c !== "eggs" || !!y.o?.includes("gekochte-eier") === !!boiled));
  if (group.length < MIN_KIND) return null;
  const kind = said[0] ?? pools[0];
  return make(x.c, group, kind && getView(kind.s)!.name);
}

/** What stands next to a suggestion: not the whole group after «nothing in this shop», not «none has a higher value» below one that has */
export const shownStanding = (at: Standing | null, offer: { shop?: string } | null): Standing | null => (at && offer && (offer.shop ? at.few : !at.higher) ? null : at);

/** «Salami bei Migros: 23 von 29 haben einen höheren Wert.» */
export function standingText({ name, of, higher, floor, open }: Standing, store: string, sure: boolean, value: number): string {
  const head = `${name} bei ${store}: `;
  // a minimum may be higher in truth, that of this product and those of others
  if (floor) return `${head}${higher ? `${open ? "mindestens " : ""}${higher}` : "keines"} von ${of} ${higher > 1 ? "liegen" : "liegt"} ${!higher && open ? "nachweislich " : ""}über diesem Mindestwert`;
  if (higher) return `${head}${open ? "mindestens " : ""}${higher} von ${of} ${higher === 1 ? "hat" : "haben"} einen höheren Wert`;
  // «the highest» would praise a low value
  return head + (sure && value >= 50 ? `beste Wahl, der höchste ${open ? "belegte " : ""}Wert von ${of}` : `keines von ${of} hat ${open ? "nachweislich " : ""}einen höheren Wert`);
}
