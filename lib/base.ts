// Types, taxonomy, scale and text helpers without the catalog (over 1 MB), so client components can import them.
import taxonomy from "./taxonomy.json";

export type StoreId = "migros" | "coop" | "aldi" | "lidl" | "denner";
export type Grade = "SEHR_GUT" | "GUT" | "AUSREICHEND" | "UNBEFRIEDIGEND";
export type AnimalKey = "cow" | "calf" | "pig" | "hen" | "turkey" | "sheep" | "rabbit" | "fish";
export type ProductKey = "milk" | "cheese" | "butter" | "yogurt" | "egg" | "sausage" | "noodle" | "mayo" | "creamcheese" | "sandwich" | "meal" | "salad" | "snack" | "soup" | "sushi" | "ramen" | "pizza" | "burger" | "ice" | "drink" | "chocolate" | "gummy" | "croissant" | "baby" | "protein";

/**
 * direct  : the pack carries a label the source rates for this product type
 * mapped  : retailer brand, rated via the certified label it carries (basis given)
 * derived : rating of the same label for the raw material (milk for cheese, meat for sausage)
 * floor   : actual label is unrated; shown at the level the origin guarantees at minimum
 * estimate: origin of the raw material not stated; the legal standard of the producing country (or the EU) is assumed.
 *           Or `assigned`: no rated label, but the pack states the way of keeping; value of the nearest rated standard
 * plant   : the ingredient list names no animal ingredient (Korean ramyun, say); no rating, listed so the search finds it
 * fish    : farmed fish and shrimp: no welfare value, but what law or label prescribe (`fish`)
 * none    : no welfare rating exists
 */
export type RatingKind = "direct" | "mapped" | "derived" | "floor" | "estimate" | "plant" | "fish" | "none";

/** One answer on farmed fish: «+» yes, «-» no, «?» not known */
export type Answer = "+" | "-" | "?";
/** The two questions on farmed fish, in the order of the signs in `FishRules.code`; the page and the text files name them alike. */
export const FISH_QUESTIONS = [
  { short: "Betäubung Pflicht", long: "Betäubung vorgeschrieben", ask: "Ist die Betäubung vor dem Töten vorgeschrieben?" },
  { short: "Höchstdichte im Label", long: "Höchstdichte im Label vorgeschrieben", ask: "Schreibt das Label eine feste Höchstdichte vor?" },
];
/** Above a list of farmed fish, once */
export const FISH_HEAD = "Was für die Zucht vorgeschrieben ist";
/** Where other groups name their best */
export const FISH_NOTE = "Zuchtfisch: was vorgeschrieben ist";
export const SIGN_WORD: Record<Answer, string> = { "+": "ja", "-": "nein", "?": "wissen wir nicht" };
export interface FishRules {
  /** both signs: stunning, density */ code: string;
  stunning: { text: string; url?: string }[];
  density: { text: string; url?: string }[];
  /** same species, form and shop, with both rules: what is prescribed, no advice */ others?: { form: string; items: { id: string; name: string }[] };
}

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
  /** Estimate from a stated way of keeping: the value is the STS's for another standard, the assignment ours */
  assigned?: boolean;
  grade?: Grade | null;
  /** STS points to best score, 0 = best */
  points?: number | null;
  /** ALI benchmark 0-10 (farmed fish only): one sentence on the card, never a rank */
  aliScore?: number | null;
  /** Name of the label as the source rates it */
  ratedAs?: string | null;
  sourceId?: string | null;
  sourceUrl?: string | null;
  basis?: string | null;
  basisUrl?: string | null;
  note?: string | null;
  evidence: string[];
  /** Product pages in the shop's own listing (research/availability.json) */
  links?: { name: string; url: string }[];
  /** Photo of a pack from Open Food Facts (CC BY-SA 3.0): public/products/<ean>.webp, size in pixels */
  image?: { ean: string; name: string; w: number; h: number };
  confidence: "high" | "medium" | "low";
  /** Wild fish: stated catch method */
  catch?: string | null;
  /** Wild fish: source on the catch method quoted in the note */
  catchUrl?: string | null;
  /** Farmed fish: what is prescribed, with sources (kind `fish`) */
  fish?: FishRules;
  /** Wild fish: published fair-fish score (0 to 10) for this species and catch method */
  fairFish?: { score: number; best: number; url: string } | null;
  /** Ids of the sorts it belongs to (Brie, Pizza ...), may include sorts of other categories */
  sorts?: string[];
  /** Names of all recorded products, for the search */
  search?: string | null;
}

export const STORES = taxonomy.stores as { id: StoreId; name: string }[];

export interface Category {
  id: string;
  name: string;
  group: "Fleisch" | "Milch und Eier" | "Fisch" | "Fertigprodukte" | "Süsses";
  animal: AnimalKey;
  product?: ProductKey;
  keywords: string[];
  /** Its page also shows the items of other categories that carry one of its sorts (a protein yogurt under High Protein) */
  collects?: boolean;
  sorts?: Sort[];
}

/** A kind of product within a category with its own ranking page, e.g. Brie in cheese at /coop/brie. */
export interface Sort {
  id: string;
  name: string;
  keywords?: string[];
  product?: ProductKey;
  /** Further categories whose page links to this sort */
  alsoIn?: string[];
}

export const CATEGORIES = taxonomy.categories as Category[];

export const GRADE_NAMES: Record<Grade, string> = {
  SEHR_GUT: "Sehr gut",
  GUT: "Gut",
  AUSREICHEND: "Ausreichend",
  UNBEFRIEDIGEND: "Unbefriedigend",
};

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

/** What a ranking page shows: a category, or one of its sorts. Both live under /<store>/<id>. */
export interface View {
  id: string;
  name: string;
  cat: Category;
  sort?: Sort;
  animal: AnimalKey;
  product?: ProductKey;
}
export function getView(id: string): View | undefined {
  for (const cat of CATEGORIES) {
    if (cat.id === id) return { id, name: cat.name, cat, animal: cat.animal, product: cat.product };
    const sort = cat.sorts?.find((s) => s.id === id);
    if (sort) return { id, name: sort.name, cat, sort, animal: cat.animal, product: sort.product ?? cat.product };
  }
}

/**
 * Article names are partly pieces of a list split at commas («…geräuchert, vorgeschnitten»). A single word or a
 * piece that starts small or with a number is no name of its own and never stands as a title: the entry's does.
 */
export const isName = (article: string) => /\s/.test(article.trim()) && /^(\p{Lu}|[«(]|aha!|yfood |yaz )/u.test(article.trim());
const telling = (s: string) => norm(s).split(" ").filter((w) => w.length >= 4);
/**
 * What an article of an entry is called on the page. A piece such as «Fleisch aus CH» reads like a name, so it must
 * also share a word with the entry; else the entry's name stands, which is what is rated.
 */
export const titleOf = (article: string, label: string) =>
  article === label || (isName(article) && telling(article).some((a) => telling(label).some((b) => a.includes(b) || b.includes(a)))) ? article : label;

export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/['’`´]/g, "")
    .replace(/ß/g, "ss")
    .replace(/œ/g, "oe")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The colour of each animal's field (design B). It names the animal, it says nothing about how good a product is. */
export const FIELD: Record<AnimalKey, string> = {
  cow: "#8ccdf5",
  pig: "#5fd3d8",
  hen: "#ffd038",
  sheep: "#ff9d6e",
  fish: "#2f6bd0",
  calf: "#c9a8f0",
  turkey: "#ff8fa8",
  rabbit: "#8fd9c4",
};

/** The field of the vegan card: several animals on green */
export const VEGAN_FIELD = "#5cc97b";

/** STS points of the worst rating (54), the zero of the welfare score. Same as pointsMax in the catalog (checked in scripts/test_search.mjs). */
export const POINTS_MAX = 54;
/** Colour bands of the rail, as gradeThresholds in the catalog. */
export const GRADE_THRESHOLDS: { grade: Grade; maxPoints: number }[] = [
  { grade: "SEHR_GUT", maxPoints: 14.5 },
  { grade: "GUT", maxPoints: 24.5 },
  { grade: "AUSREICHEND", maxPoints: 38.5 },
  { grade: "UNBEFRIEDIGEND", maxPoints: 54 },
];
/** Said on every card whose value the STS gave to something else */
export const OUR_CALL = "Zuordnung von uns, nicht vom STS";

/** Band a number of STS points falls into: a colour for estimates, never a grade. */
export function bandOf(points: number): Grade {
  return GRADE_THRESHOLDS.find((t) => points <= t.maxPoints)?.grade ?? "UNBEFRIEDIGEND";
}

/** Heading above the best products of a ranking; «Beste Wahl» reads as advice, so not for the lowest band. */
export function bestTitle(points: number | null | undefined): string {
  return points != null && bandOf(points) === "UNBEFRIEDIGEND" ? "Höchster belegter Wert" : "Beste Wahl";
}

/**
 * STS points of the Swiss legal minimum per category, used as a reference tick on the scale.
 * Label-Kompass "CH-Gesetzgebung" for the six rated species; dairy uses milk, egg products use eggs,
 * charcuterie uses pork; turkey and lamb from the Coop Tierwohlmatrix 2023.
 */
export const CH_LAW_POINTS: Record<string, number> = {
  beef: 36, veal: 36, pork: 35, chicken: 42, turkey: 42, lamb: 35, charcuterie: 35,
  milk: 39, cream_butter: 39, cheese: 39, cream_cheese: 39, yogurt_quark: 39, eggs: 40, egg_products: 40, mayonnaise: 40,
  milk_drinks: 39, protein: 39, ice_cream: 39, chocolate: 39,
};

/**
 * Welfare score 0-100, more is better, for display only (ranking uses the STS points).
 * 100 = STS best score (0 points missing), 0 = pointsMax (54) points missing.
 */
export function welfareScore(points: number): number {
  return Math.round(100 * (1 - points / POINTS_MAX));
}

const SPECIES_ANIMAL: Record<string, AnimalKey> = { Rind: "cow", Kalb: "calf", Schwein: "pig", Poulet: "hen", Truthahn: "turkey", Lamm: "sheep", Eier: "hen", Milch: "cow" };

/** The animal a rating is about: the one named in `ratedAs` («EU Gesetzgebung, Poulet»), a fish for a farmed one, else the
 *  one of the group. Turkey is reckoned like chicken but stays a turkey. */
export function ratedAnimal(category: string, ratedAs?: string | null, kind?: RatingKind): AnimalKey {
  const own = getCategory(category)!.animal;
  if (kind === "fish") return "fish";
  const species = ratedAs?.split(", ").find((part) => part in SPECIES_ANIMAL);
  return own === "turkey" || !species ? own : SPECIES_ANIMAL[species];
}

/** A text speaks of a sort: «Le Gruyère AOP» of gruyere, not of reibkaese */
export const named = (sort: string, text: string) => {
  const { sort: s, name } = getView(sort)!;
  const said = norm(text);
  return [name, ...(s?.keywords ?? [])].some((n) => norm(n).split(" ").some((w) => w.length > 3 && said.includes(w)));
};
