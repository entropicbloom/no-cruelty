import catalogJson from "../data/shop-catalog.json";
import { STORES, CATEGORIES, getView, norm, type Grade, type ShopItem, type StoreId, type View } from "./base";
import { pageOf } from "./compare";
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
  /** store id -> date its own online listing was read */
  listings?: Record<string, string>;
  items: ShopItem[];
}

export const catalog = catalogJson as unknown as ShopCatalog;

export function itemsFor(store: StoreId, category?: string) {
  return catalog.items.filter((i) => i.store === store && (!category || i.category === category));
}

/** Items of a ranking page: a category, or a sort (which may include items of other categories, e.g. burgers under beef). */
export function itemsOf(store: StoreId, view: View) {
  const { sort, cat } = view;
  if (sort) return catalog.items.filter((i) => i.store === store && i.sorts?.includes(sort.id));
  if (!cat.collects) return itemsFor(store, cat.id);
  const own = new Set((cat.sorts ?? []).map((s) => s.id));
  return catalog.items.filter((i) => i.store === store && (i.category === cat.id || i.sorts?.some((s) => own.has(s))));
}

/** Sorts of a category with entries in this store, with their number. */
export function sortsWithItems(store: StoreId, categoryId: string): { view: View; count: number }[] {
  return (CATEGORIES.find((c) => c.id === categoryId)?.sorts ?? [])
    .map((s) => ({ view: getView(s.id)!, count: catalog.items.filter((i) => i.store === store && i.sorts?.includes(s.id)).length }))
    .filter((x) => x.count > 0);
}

/** Sorts of other categories the page of this category links to (protein drinks under milk drinks). */
export function relatedSorts(store: StoreId, categoryId: string) {
  return CATEGORIES.filter((c) => c.id !== categoryId).flatMap((c) =>
    sortsWithItems(store, c.id).filter((x) => x.view.sort?.alsoIn?.includes(categoryId)),
  );
}

/** A sort page with fewer entries than this is no real ranking: reachable, but not for search engines. */
export const MIN_INDEXED = 3;

/** Best first: STS points ascending, then farmed fish (both rules prescribed first, the others in no order), products without an animal ingredient, estimates, unrated last. */
const sortKey = (i: ShopItem) => {
  if (i.kind === "none") return 10_000;
  if (i.kind === "fish") return i.fish!.code === "++" ? 1_000 : 1_001;
  if (i.kind === "plant") return 4_000;
  if (i.kind === "estimate") return 5_000 + (i.points ?? 0);
  if (i.points != null) return i.points - (i.kind === "floor" ? 0.5 : 0);
  return 9_000;
};
export function rank(items: ShopItem[]): ShopItem[] {
  return [...items].sort((a, b) => sortKey(a) - sortKey(b) || a.label.localeCompare(b.label, "de"));
}

/** Ranked items of one page, split as shown: STS-rated, farmed fish, estimates, wild fish, unrated, and the best choice. */
export function ranking(items: ShopItem[]) {
  const ranked = rank(items);
  const sts = ranked.filter((i) => i.points != null && i.kind !== "none" && i.kind !== "estimate" && i.kind !== "plant");
  // Farmed fish: signs instead of a value, so never the best choice of anything
  const farmed = ranked.filter((i) => i.kind === "fish");
  const estimated = ranked.filter((i) => i.kind === "estimate");
  const plant = ranked.filter((i) => i.kind === "plant");
  const open = ranked.filter((i) => i.kind === "none" || (i.kind !== "plant" && i.kind !== "fish" && i.points == null));
  // Wild fish has no score on our scales: own section, the few with a fair-fish score first
  const isWild = (i: ShopItem) => i.fishType === "wild";
  const wild = open.filter(isWild).sort((a, b) => (b.fairFish?.score ?? 0) - (a.fairFish?.score ?? 0));
  const unrated = open.filter((i) => !isWild(i));
  // Best choice: everything tied with the first entry of the main list; never an estimate
  const best = sts.filter((i) => sortKey(i) === sortKey(sts[0]));
  return { ranked, sts, farmed, plant, estimated, wild, unrated, best, rest: sts.slice(best.length) };
}

/** What the search of a store page needs, without the rest of the catalog. */
export function searchIndex(store: StoreId): SearchIndex {
  const cats: Record<string, number> = {}, sorts: Record<string, number> = {}, pages: string[] = [];
  const items = rank(itemsFor(store)).map((i) => {
    cats[i.category] = (cats[i.category] ?? 0) + 1;
    for (const s of i.sorts ?? []) sorts[s] = (sorts[s] ?? 0) + 1;
    const names = (i.sorts ?? []).map((s) => getView(s)?.name ?? "");
    // without the words of the label, which the search reads from the label itself: keeps the index small
    const label = new Set(norm(i.label).split(" "));
    const t = [...new Set(norm([i.examples, i.search, ...names].filter(Boolean).join(" ")).split(" "))].filter((w) => w && !label.has(w)).join(" ");
    const page = pageOf({ o: i.sorts, c: i.category, l: i.label });
    if (page !== i.category && !pages.includes(page)) pages.push(page);
    return { id: i.id, cat: i.category, pg: page === i.category ? undefined : pages.indexOf(page), label: i.label, t, k: i.kind, g: i.grade ?? undefined, p: i.points ?? undefined, f: i.fish?.code };
  });
  for (const c of CATEGORIES) if (c.collects) cats[c.id] = itemsOf(store, getView(c.id)!).length;
  return { cats, sorts, pages, items };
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

/** How the shops' own online listings decide what is shown (/quellen; scripts/build_agent_docs.mjs has the same text). */
export function listingText(): string {
  const read = STORES.filter((s) => catalog.listings?.[s.id]);
  const rest = STORES.filter((s) => !catalog.listings?.[s.id]);
  const day = new Date(Object.values(catalog.listings ?? {}).sort().at(-1) ?? catalog.generated);
  const date = day.toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
  const names = (l: { name: string }[]) => l.map((s) => s.name).join(", ").replace(/, ([^,]*)$/, " und $1");
  return (
    `Bei ${names(read)} haben wir die Einträge am ${date} mit dem Online-Sortiment des Ladens verglichen. Was dort fehlt, zeigen wir nicht, ausser den regionalen Artikeln der Migros: Die stammen von Migipedia, weil das Online-Sortiment nur die einer Region zeigt. ` +
    `Wo wir es nicht sicher entscheiden konnten oder das Online-Sortiment eine Gruppe nur lückenhaft oder gar nicht führt, etwa Sandwiches, bleiben die Einträge stehen.` +
    (rest.length ? ` Für ${names(rest)} gibt es diesen Vergleich nicht.` : "")
  );
}

/** Date of the assortment check for a category: the shop's own listing where it was compared, else the research of the group. */
export function standDate(store: StoreId, categoryId: string): string {
  return catalog.listings?.[store] ?? catalog.categoryStand?.[categoryId] ?? catalog.generated;
}

