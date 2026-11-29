import catalogJson from "../data/shop-catalog.json";

export type StoreId = "migros" | "coop" | "aldi" | "lidl" | "denner";
export type Grade = "SEHR_GUT" | "GUT" | "AUSREICHEND" | "UNBEFRIEDIGEND";
export type AnimalKey = "cow" | "calf" | "pig" | "hen" | "turkey" | "sheep" | "rabbit" | "fish";
export type ProductKey = "milk" | "cheese" | "butter" | "yogurt" | "egg" | "sausage" | "noodle";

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
  items: ShopItem[];
}

export const catalog = catalogJson as unknown as ShopCatalog;

export const STORES: { id: StoreId; name: string }[] = [
  { id: "migros", name: "Migros" },
  { id: "coop", name: "Coop" },
  { id: "aldi", name: "Aldi" },
  { id: "lidl", name: "Lidl" },
  { id: "denner", name: "Denner" },
];

export interface Category {
  id: string;
  name: string;
  group: "Fleisch" | "Milch und Eier" | "Fisch";
  animal: AnimalKey;
  product?: ProductKey;
  keywords: string[];
}

export const CATEGORIES: Category[] = [
  { id: "beef", name: "Rind", group: "Fleisch", animal: "cow", keywords: ["rindfleisch", "hackfleisch", "gehacktes", "steak", "entrecote", "burger", "siedfleisch", "beef"] },
  { id: "veal", name: "Kalb", group: "Fleisch", animal: "calf", keywords: ["kalbfleisch", "kalbsbratwurst", "geschnetzeltes", "schnitzel", "veal"] },
  { id: "pork", name: "Schwein", group: "Fleisch", animal: "pig", keywords: ["schweinefleisch", "kotelett", "speck", "filet", "nierstück", "bratspeck"] },
  { id: "chicken", name: "Poulet", group: "Fleisch", animal: "hen", keywords: ["huhn", "hähnchen", "pouletbrust", "chicken", "geflügel", "nuggets", "flügeli"] },
  { id: "turkey", name: "Truthahn", group: "Fleisch", animal: "turkey", keywords: ["trute", "truten", "pute", "geflügel"] },
  { id: "lamb", name: "Lamm", group: "Fleisch", animal: "sheep", keywords: ["schaf", "lammfleisch", "gigot", "lammkotelett"] },
  { id: "other_meat", name: "Weiteres Fleisch", group: "Fleisch", animal: "rabbit", keywords: ["kaninchen", "wild", "reh", "hirsch", "ziege", "gitzi", "pferd", "ente"] },
  { id: "charcuterie", name: "Wurst und Aufschnitt", group: "Fleisch", animal: "pig", product: "sausage", keywords: ["wurst", "cervelat", "bratwurst", "schinken", "salami", "aufschnitt", "trockenfleisch", "bündnerfleisch", "wienerli"] },
  { id: "milk", name: "Milch", group: "Milch und Eier", animal: "cow", product: "milk", keywords: ["vollmilch", "drink", "lait", "milchdrink"] },
  { id: "cream_butter", name: "Butter und Rahm", group: "Milch und Eier", animal: "cow", product: "butter", keywords: ["butter", "rahm", "sahne", "vollrahm", "kaffeerahm", "doppelrahm"] },
  { id: "cheese", name: "Käse", group: "Milch und Eier", animal: "cow", product: "cheese", keywords: ["gruyere", "emmentaler", "mozzarella", "raclette", "fondue", "hüttenkäse", "appenzeller", "tilsiter"] },
  { id: "yogurt_quark", name: "Joghurt und Quark", group: "Milch und Eier", animal: "cow", product: "yogurt", keywords: ["jogurt", "yoghurt", "quark", "skyr", "dessert", "crème"] },
  { id: "eggs", name: "Eier", group: "Milch und Eier", animal: "hen", product: "egg", keywords: ["ei", "freiland", "bodenhaltung", "freilandeier"] },
  { id: "egg_products", name: "Eierteigwaren", group: "Milch und Eier", animal: "hen", product: "noodle", keywords: ["teigwaren", "nudeln", "pasta", "spätzli", "hörnli", "eiernudeln"] },
  { id: "fish_seafood", name: "Fisch und Meeresfrüchte", group: "Fisch", animal: "fish", keywords: ["lachs", "forelle", "thunfisch", "crevetten", "garnelen", "zander", "egli", "muscheln", "dorsch", "pangasius"] },
];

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
