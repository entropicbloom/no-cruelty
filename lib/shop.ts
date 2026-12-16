import catalogJson from "../data/shop-catalog.json";
import taxonomy from "./taxonomy.json";

export type StoreId = "migros" | "coop" | "aldi" | "lidl" | "denner";
export type Grade = "SEHR_GUT" | "GUT" | "AUSREICHEND" | "UNBEFRIEDIGEND";
export type AnimalKey = "cow" | "calf" | "pig" | "hen" | "turkey" | "sheep" | "rabbit" | "fish";
export type ProductKey = "milk" | "cheese" | "butter" | "yogurt" | "egg" | "sausage" | "noodle" | "mayo" | "creamcheese" | "sandwich" | "meal" | "salad" | "snack" | "soup";

/**
 * direct  : the pack carries a label the source rates for this product type
 * mapped  : retailer brand, rated via the certified label it carries (basis given)
 * derived : rating of the same label for the raw material (milk for cheese, meat for sausage)
 * floor   : actual label is unrated; shown at the level the origin guarantees at minimum
 * none    : no welfare rating exists
 */
export type RatingKind = "direct" | "mapped" | "derived" | "floor" | "none";

export interface ShopItem {
  id: string;
  store: StoreId;
  category: string;
  fishType?: "farmed" | "wild" | null;
  label: string;
  /** Example products, shown under the label */
  examples?: string | null;
  /** Name as recorded by the research, for reference */
  packName?: string;
  origin?: string | null;
  kind: RatingKind;
  grade?: Grade | null;
  /** STS points to best score, 0 = best */
  points?: number | null;
  /** ALI benchmark 0-10, higher = better (farmed fish only) */
  aliScore?: number | null;
  /** Name of the label as the source rates it */
  ratedAs?: string | null;
  sourceId?: string | null;
  sourceUrl?: string | null;
  basis?: string | null;
  basisUrl?: string | null;
  note?: string | null;
  evidence: string[];
  confidence: "high" | "medium" | "low";
}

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

export const STORES = taxonomy.stores as { id: StoreId; name: string }[];

export interface Category {
  id: string;
  name: string;
  group: "Fleisch" | "Milch und Eier" | "Fisch" | "Fertigprodukte";
  animal: AnimalKey;
  product?: ProductKey;
  keywords: string[];
}

export const CATEGORIES = taxonomy.categories as Category[];

export const GRADE_NAMES: Record<Grade, string> = {
  SEHR_GUT: "Sehr gut",
  GUT: "Gut",
  AUSREICHEND: "Ausreichend",
  UNBEFRIEDIGEND: "Unbefriedigend",
};

export const GRADE_ORDER: Grade[] = ["SEHR_GUT", "GUT", "AUSREICHEND", "UNBEFRIEDIGEND"];

export const GRADE_COLOR: Record<Grade, string> = {
  SEHR_GUT: "#3b7a3a",
  GUT: "#86861c",
  AUSREICHEND: "#b5682b",
  UNBEFRIEDIGEND: "#9b2c26",
};

/** Darker variants for grade words in running text (WCAG AA on the page background). */
export const GRADE_TEXT: Record<Grade, string> = {
  SEHR_GUT: "#2e6630",
  GUT: "#5f5f12",
  AUSREICHEND: "#8a4b1c",
  UNBEFRIEDIGEND: "#8c2722",
};

export function getStore(id: string) {
  return STORES.find((s) => s.id === id);
}
export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}

export function itemsFor(store: StoreId, category?: string) {
  return catalog.items.filter((i) => i.store === store && (!category || i.category === category));
}

/** Best first: STS points ascending, then ALI score descending, unrated last. */
export function rank(items: ShopItem[]): ShopItem[] {
  const key = (i: ShopItem) => {
    if (i.kind === "none") return 10_000;
    if (i.points != null) return i.points - (i.kind === "floor" ? 0.5 : 0);
    if (i.aliScore != null) return 1000 + (10 - i.aliScore);
    return 9_000;
  };
  return [...items].sort((a, b) => key(a) - key(b) || a.label.localeCompare(b.label, "de"));
}

/** Same order key as rank(): equal keys are equally good. */
const sortKey = (i: ShopItem) => (i.points != null ? i.points - (i.kind === "floor" ? 0.5 : 0) : 1000 + (10 - (i.aliScore ?? 0)));

/** Ranked items of one page, split as shown: STS-rated, farmed fish (ALI), unrated, and the best choice. */
export function ranking(items: ShopItem[]) {
  const ranked = rank(items);
  const sts = ranked.filter((i) => i.kind !== "none" && i.points != null);
  const ali = ranked.filter((i) => i.kind !== "none" && i.points == null && i.aliScore != null);
  const unrated = ranked.filter((i) => i.kind === "none" || (i.points == null && i.aliScore == null));
  // Best choice: everything tied with the first entry of the main list (max. 3)
  const main = sts.length ? sts : ali;
  const best = main.filter((i) => sortKey(i) === sortKey(main[0])).slice(0, 3);
  return { ranked, sts, ali, unrated, main, best, rest: main.slice(best.length) };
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

export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * STS points of the Swiss legal minimum per category, used as a reference tick on the scale.
 * Label-Kompass "CH-Gesetzgebung" for the six rated species; dairy uses milk, egg products use eggs,
 * charcuterie uses pork; turkey and lamb from the Coop Tierwohlmatrix 2023.
 */
export const CH_LAW_POINTS: Record<string, number> = {
  beef: 36, veal: 36, pork: 35, chicken: 42, turkey: 42, lamb: 35, charcuterie: 35,
  milk: 39, cream_butter: 39, cheese: 39, cream_cheese: 39, yogurt_quark: 39, eggs: 40, egg_products: 40, mayonnaise: 40,
};

/**
 * Welfare score 0-100, more is better, for display only (ranking uses the STS points).
 * 100 = STS best score (0 points missing), 0 = pointsMax (54) points missing.
 */
export function welfareScore(points: number): number {
  return Math.round(100 * (1 - points / catalog.pointsMax));
}
