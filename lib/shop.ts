import catalogJson from "../data/shop-catalog.json";
import { CATEGORIES, getView, norm, type Grade, type ShopItem, type StoreId, type View } from "./base";
import type { SearchIndex } from "./search";

export * from "./base";

export interface RatingSource {
  id: string;
  name: string;
  publisher: string;
  url: string;
  year?: string;
  scale: string;
}

export interface ShopCatalog {
  generated: string;
  pointsMax: number;
  gradeThresholds: { grade: Grade; maxPoints: number }[];
  gradeThresholdsSource: string;
  sources: RatingSource[];
  categoryNotes: Record<string, string>;
  /** Date of the assortment check where it differs from `generated` (ISO date) */
  categoryStand?: Record<string, string>;
  items: ShopItem[];
}

export const catalog = catalogJson as unknown as ShopCatalog;

export function itemsFor(store: StoreId, category?: string) {
  return catalog.items.filter((i) => i.store === store && (!category || i.category === category));
}

/** Items of a ranking page: a category, or a sort (which may include items of other categories, e.g. burgers under beef). */
export function itemsOf(store: StoreId, view: View) {
  const { sort } = view;
  return sort ? catalog.items.filter((i) => i.store === store && i.sorts?.includes(sort.id)) : itemsFor(store, view.id);
}

/** Sorts of a category with entries in this store, with their number. */
export function sortsWithItems(store: StoreId, categoryId: string): { view: View; count: number }[] {
  return (CATEGORIES.find((c) => c.id === categoryId)?.sorts ?? [])
    .map((s) => ({ view: getView(s.id)!, count: catalog.items.filter((i) => i.store === store && i.sorts?.includes(s.id)).length }))
    .filter((x) => x.count > 0);
}

/** A sort page with fewer entries than this is no real ranking: reachable, but not for search engines. */
export const MIN_INDEXED = 3;

/** Best first: STS points ascending, then ALI score descending, then products without an animal ingredient, estimates, unrated last. */
const sortKey = (i: ShopItem) => {
  if (i.kind === "none") return 10_000;
  if (i.kind === "plant") return 4_000;
  if (i.kind === "estimate") return 5_000 + (i.points ?? 0);
  if (i.points != null) return i.points - (i.kind === "floor" ? 0.5 : 0);
  if (i.aliScore != null) return 1000 + (10 - i.aliScore);
  return 9_000;
};
export function rank(items: ShopItem[]): ShopItem[] {
  return [...items].sort((a, b) => sortKey(a) - sortKey(b) || a.label.localeCompare(b.label, "de"));
}

/** Ranked items of one page, split as shown: STS-rated, farmed fish (ALI), estimates, wild fish, unrated, and the best choice. */
export function ranking(items: ShopItem[]) {
  const ranked = rank(items);
  const rated = ranked.filter((i) => i.kind !== "none" && i.kind !== "estimate" && i.kind !== "plant");
  const sts = rated.filter((i) => i.points != null);
  const ali = rated.filter((i) => i.points == null && i.aliScore != null);
  const estimated = ranked.filter((i) => i.kind === "estimate");
  const plant = ranked.filter((i) => i.kind === "plant");
  const open = ranked.filter((i) => i.kind === "none" || (i.kind !== "plant" && i.points == null && i.aliScore == null));
  // Wild fish has no score on our scales: own section, the few with a fair-fish score first
  const isWild = (i: ShopItem) => i.fishType === "wild";
  const wild = open.filter(isWild).sort((a, b) => (b.fairFish?.score ?? 0) - (a.fairFish?.score ?? 0));
  const unrated = open.filter((i) => !isWild(i));
  // Best choice: everything tied with the first entry of the main list; never an estimate
  const main = sts.length ? sts : ali;
  const best = main.filter((i) => sortKey(i) === sortKey(main[0]));
  return { ranked, sts, ali, plant, estimated, wild, unrated, main, best, rest: main.slice(best.length) };
}

/** What the search of a store page needs, without the rest of the catalog. */
export function searchIndex(store: StoreId): SearchIndex {
  const cats: Record<string, number> = {}, sorts: Record<string, number> = {};
  const items = rank(itemsFor(store)).map((i) => {
    cats[i.category] = (cats[i.category] ?? 0) + 1;
    for (const s of i.sorts ?? []) sorts[s] = (sorts[s] ?? 0) + 1;
    const names = (i.sorts ?? []).map((s) => getView(s)?.name ?? "");
    const t = [...new Set(norm([i.label, i.examples, i.search, ...names].filter(Boolean).join(" ")).split(" "))].join(" ");
    return { id: i.id, cat: i.category, label: i.label, t, k: i.kind, g: i.grade ?? undefined, p: i.points ?? undefined, a: i.aliScore ?? undefined };
  });
  return { cats, sorts, items };
}

/** Groups whose assortment was checked later than the catalog date: [ISO date, category names], oldest first. */
export function laterStands(): [string, string[]][] {
  const by: Record<string, string[]> = {};
  for (const c of CATEGORIES) {
    const d = catalog.categoryStand?.[c.id];
    if (d && d !== catalog.generated) (by[d] ??= []).push(c.name);
  }
  return Object.entries(by).sort(([a], [b]) => a.localeCompare(b));
}

/** «A, B sowie C» */
export function listDe(names: string[]): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} sowie ${names.at(-1)}`;
}

/** Date of the assortment check for a category. */
export function standDate(categoryId: string): string {
  return catalog.categoryStand?.[categoryId] ?? catalog.generated;
}

