// Finds the product on a photographed pack among all known articles of the five shops (data/scan-products.json).
// Pure functions: the index is passed in, so a script can test them.
import { norm, type Grade, type RatingKind, type StoreId } from "./base";

/** One catalog entry with the names and barcodes of all its known articles. Short keys keep the file small. */
export interface ScanProduct {
  id: string;
  /** store */ s: StoreId;
  /** category */ c: string;
  /** label */ l: string;
  /** rating kind */ k: RatingKind;
  g?: Grade;
  p?: number;
  /** farmed fish: both signs (`FishRules.code`) */ f?: string;
  /** no longer in the shop's listing: no page of its own */ gone?: boolean;
  /** only with `gone`: what it is rated as, note and source, shown on the card */ r?: string;
  t?: string;
  u?: string;
  /** names of its articles */ n?: string[];
  /** barcodes */ e?: string[];
  /** sorts (lib/taxonomy.json) */ o?: string[];
  /** kinds of meat and fish in it, «-» for none; missing: not known */ m?: string;
  /** the animal its value is about, when the group is mixed (as in `ratedAs`) */ sp?: string;
  /** logo on the pack that the label does not name */ lg?: string;
  /** photo of the pack: number, width, height, article */ i?: [string, number, number, string];
  /** a minimum: the older STS value of its own label, 0 to 100 */ q?: number;
  /** farmed fish: others with both signs, [id, name] */ fo?: [string, string][];
  /** shown to be sold in the shop now */ v?: 1;
  /** wild fish: its gear, when there is a sentence for it (data/gear.json) */ x?: string;
  /** wild fish: catch method and fair-fish score, «-» when neither is known */ w?: string;
}

/** What was read on the pack. */
export interface PackText {
  /** a bare name from Open Food Facts, not read on a photo */ listed?: boolean;
  barcode?: string | null;
  /** as the pack shows it */ shop?: string | null;
  /** as the visitor chose it */ inShop?: StoreId | null;
  brand?: string | null;
  name?: string | null;
  nameDe?: string | null;
  words?: string[];
  labels?: string[];
}

/** Names of articles in the shops' listings that no entry covers (research/other-articles.json) */
export type OtherArticles = Partial<Record<StoreId, string[]>>;

export interface ProductHit {
  product: ScanProduct;
  /** The article name that fitted best */
  article: string;
  /** 0 to 1 */
  score: number;
  /** The brand on the pack is that of the article, or the barcode is */
  brand: boolean;
}

export interface ProductResult {
  by: "barcode" | "name" | null;
  /** Best first, the worse rating first among equals; more than one when the pack text fits several */
  hits: ProductHit[];
  /** The pack fits an article best that has no rating here */
  other?: { store: StoreId; article: string; score: number };
  /** The second look found none that fits: what came close, to be shown as a question only */
  near?: ProductHit[];
  /** by the rule for an own brand's plain yoghurt (`ownYoghurt`) */
  own?: boolean;
}

/** Check digit of EAN-8, UPC-A and EAN-13. */
export function validBarcode(code: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false;
  const d = [...code].map(Number);
  const check = d.pop()!;
  const sum = d.reverse().reduce((n, x, i) => n + x * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === check;
}

/** A code the shop itself made for goods sold by weight */
const weighed = (code: string) => /^2\d{12}$/.test(code.replace(/\D/g, "").replace(/^0+/, ""));

export function byBarcode(index: ScanProduct[], code: string): ScanProduct[] {
  const c = code.replace(/\D/g, "");
  if (!validBarcode(c)) return [];
  const key = c.replace(/^0+/, "");
  const exact = index.filter((p) => p.e?.includes(key));
  if (exact.length) return exact;
  // 13 digits starting with 2: made by the shop for goods sold by weight, the last ones hold the price
  // (2000000... is a filler several shops use, it names no article)
  if (key.length === 13 && key[0] === "2" && !key.startsWith("2000000")) return index.filter((p) => p.e?.some((e) => e.length === 13 && e.startsWith(key.slice(0, 7))));
  return [];
}

/**
 * Weighing codes (first seven digits) under which the known names speak of different things, read on 2026-12-29:
 * shops assign them themselves and may reuse them. No value from such a code alone, a question instead.
 */
const CONTESTED = new Set(["2040001", "2099461", "2109515", "2131085", "2170974", "2189890"]);
export function contested(code: string): boolean {
  const c = code.replace(/\D/g, "").replace(/^0+/, "");
  return c.length === 13 && CONTESTED.has(c.slice(0, 7));
}

/** A photographed pack that says vegan twice: a vegan mark, and the word in its name or in the listed article that fits. */
export function saysVegan(pack: PackText, article?: string): boolean {
  const word = (s?: string | null) => /(^|[^a-z])vegan/.test(norm(s ?? ""));
  return (pack.labels ?? []).some(word) && [pack.name, pack.nameDe, article].some(word);
}

/** Spellings and languages that mean the same on Swiss packs: German word first, then what stands for it. */
const SAME: Record<string, string> = Object.fromEntries(
  `joghurt jogurt yogurt yoghurt yogourt yaourt jog jogurts
geflugel volaille pollame
poulet poule huhn hahnchen huhnchen chicken pollo hahn
truten pute puten truthahn dinde tacchino turkey
rind boeuf manzo beef bovino
kalb veau vitello veal
schwein schweins porc maiale pork suino
lamm agneau agnello lamb
lachs saumon salmone salmon
thon tonno thunfisch tuna
crevetten crevettes gamberetti shrimps shrimp garnelen gamberi
forelle truite trota trout
tintenfisch poulpe octopus oktopus calamares calmar
fisch poisson pesce fish
eier ei eiern oeuf oeufs uova uovo eggs egg
milch lait milk
rahm creme crema cream sahne panna
butter beurre burro
kase fromage fromages formaggio cheese
reibkase rape grattugiato
schinken jambon prosciutto ham
speck lard bacon lardons pancetta
wurst saucisse saucisses salsiccia sausage wurstchen
bratwurst rostbratwurst
hackfleisch hachee hachis macinata gehacktes hache
schnitzel escalope escalopes scaloppine
brust poitrine petto breast
paniert panee panees impanata impanati impanato panata panati panato breaded
schokolade chocolat cioccolato chocolate choco schoko schoggi chocolats
erdbeer fraise fraises fragola strawberry erdbeere erdbeeren
himbeer framboise framboises lampone raspberry himbeere himbeeren
heidelbeer myrtille myrtilles mirtillo blueberry heidelbeere heidelbeeren blaubeere
kirsche cerise cerises ciliegia cherry kirschen
aprikose abricot abricots albicocca apricot aprikosen
pfirsich peche pesca peach
apfel pomme mela apple
zitrone citron limone lemon
kokos coco cocco coconut kokosnuss
haselnuss noisette noisettes nocciola hazelnut haselnusse nocciole
mandel amande amandes mandorla almond mandeln
vanille vaniglia vanilla
caramel karamell caramello
kaffee cafe caffe coffee
honig miel miele honey
bio biologisch biologique biologico organic
laktosefrei lactosefree lactose
nature naturel natur naturale
glace eis gelato
suppe soupe zuppa soup veloute potage
salat salade insalata salad
nudeln nouilles noodles noodle
teigwaren pates
kartoffel pomme-de-terre patate potato kartoffeln
gemuse legume legumes verdura vegetable
krauter herbes erbe herbs
knoblauch ail aglio garlic
geschnitten geschn tranchen tranches scheiben fette sliced
gerauchert fume affumicato smoked fumee
frisch frais fraiche fresco
halbfett demi
mager maigre magro
gebraten roti arrosto
milchreis riz-au-lait
quark sere
brot pain pane bread
fleischballchen boulettes meatballs polpette hackballchen
mandarine clementine
orange arancia
feige figue figues fig feigen
birne poire pera pear birnen
nuss noix noci nuts nusse
pistazie pistache pistacchio pistazien
mokka mocha moka mocca
reis riz riso rice
scharf piquant piccante spicy hot
pfeffer poivre pepe pepper
senf moutarde senape mustard
tomate tomates pomodoro tomaten tomato
spinat epinards spinaci
pilz champignons funghi mushroom pilze champignon
kuchen gateau torta cake
guetzli biscuits biscuit biscotti kekse guezli cookies
fruchte fruits frutta fruit fruit
waldbeer waldbeeren
schweizer suisse svizzero swiss schweiz svizzera
drink boisson bevanda getrank
weiss blanc bianco white weisse
dunkel noir noire fondente dark nero
wild gibier selvaggina`
    .split("\n")
    .flatMap((l) => l.split(" ").slice(1).filter((w) => !w.includes("-")).map((w) => [w, l.split(" ")[0]])),
);
const STOP = new Set("und mit aus der die das den im in vom von zum zur fur ohne et de la le du les au aux avec con di e il del della the of with ca g kg ml l cl x stuck portionen ab".split(" "));
/** Lines and marks that make another product: a pack without them is not that product, and the other way round. */
const MARKS = new Set(["bio", "demeter", "knospe", "naturaplan", "naturafarm", "kagfreiland", "vegan", "protein"]);

/** Words that mean something else together than each alone. «pané» is breaded, «pane» is bread: told apart before the accents go. */
const phrases = (s: string) =>
  norm(s.replace(/pané(?![a-zà-ü])/gi, "paniert"))
    .replace(/\bm (classic|budget)\b/g, "m$1")
    .replace(/\bice cream\b/g, "glace")
    .replace(/\bcream cheese\b/g, "frischkase")
    .replace(/\bblancs? (de |d )?(poulet|dinde|volaille)\b/g, "brust $2")
    .replace(/\bblancs? d (oeuf|oeufs)\b/g, "eiweiss");
const tokens = (s: string) => {
  const out = new Set<string>();
  for (const w of phrases(s).split(" ")) if (w && !STOP.has(w) && !/^\d/.test(w)) out.add(SAME[w] ?? w);
  return [...out];
};

/** Signs that tell two otherwise equal articles of a shop apart, and with them the rating. */
const SIGNS = {
  "IP-SUISSE": /\b(ip suisse|ips|terrasuisse|terra suisse)\b/,
  "Terra Natura": /\bterra natura\b/,
  ASC: /\b(asc|aquaculture stewardship council)\b/,
  "Cura Porc": /\bcura porc\b/,
};
export type Sign = keyof typeof SIGNS;
const signs = (text: string) => (Object.keys(SIGNS) as Sign[]).filter((k) => SIGNS[k].test(norm(text)));
/** The signs read on the pack itself */
const packSigns = (pack: PackText) => signs([pack.brand, pack.name, ...(pack.words ?? []), ...(pack.labels ?? [])].join(" "));
/** The signs an entry stands for («ohne ASC-Logo» is none) */
export const hitSigns = (p: ScanProduct, article: string) => signs(`${p.l} ${article}`.replace(/ohne [\w-]+/gi, ""));

interface Variant {
  /** null: an article without an entry */ product: ScanProduct | null;
  store: StoreId;
  article: string;
  /** words of the label and of the article */ label: string[];
  own: string[];
}
interface Prepared {
  variants: Variant[];
  idf: Map<string, number>;
  /** word -> shops with an article that carries it */
  shops: Map<string, Set<StoreId>>;
}
/** Weights, tuned on photos and barcode names (scripts/scan_eval.mjs) */
const T = { nameDe: 0.7, words: 0.4, label: 0.2, foreign: 0.3, pack: 0.55, own: 0.94, brand: 0.7, shop: 0.8, chosen: 0.7, full: 11, unknown: 4, bio: 0.8, mark: 0.9, sign: 0.85, vegan: 0.6, min: 0.42, other: 1.04 };
const cache = new WeakMap<ScanProduct[], Prepared>();
const SHOPS = new Set(["migros", "coop", "aldi", "lidl", "denner"]);

function prepare(index: ScanProduct[], others: OtherArticles): Prepared {
  let p = cache.get(index);
  if (p) return p;
  const variants: Variant[] = [], count = new Map<string, number>();
  for (const product of index) {
    const label = tokens(product.l);
    for (const article of [product.l, ...(product.n ?? [])]) {
      const own = tokens(article);
      new Set([...label, ...own]).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
      variants.push({ product, store: product.s, article, label, own });
    }
  }
  for (const [store, names] of Object.entries(others) as [StoreId, string[]][])
    for (const article of names) {
      const own = tokens(article);
      own.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
      variants.push({ product: null, store, article, label: [], own });
    }
  const shops = new Map<string, Set<StoreId>>();
  for (const v of variants) for (const t of [...v.label, ...v.own]) (shops.get(t) ?? shops.set(t, new Set()).get(t)!).add(v.store);
  p = { variants, shops, idf: new Map([...count].map(([t, n]) => [t, SHOPS.has(t) ? 1.5 : Math.log(1 + variants.length / n)])) };
  cache.set(index, p);
  return p;
}

/** Among equals: what the shop still lists, then the worse rating. */
const byRating = (a: ScanProduct, b: ScanProduct) => Number(!!a.gone) - Number(!!b.gone) || (b.p ?? 0) - (a.p ?? 0);

/** Not for eating, or not by people: «Shampoo Milk & Honey», «Katzenfutter mit Rind». */
const NOT_FOOD = /shampoo|shampo+ing|pour les mains|duschgel|douchegel|gel douche|seife\b|savon|sapone|waschmittel|lessive|detersivo|spülmittel|weichspüler|bodylotion|handcreme|körpermilch|zahnpasta|dentifrice|deodorant|(hunde|katzen|tier|vogel)(futter|snack|nahrung)|(cat|dog|pet) food|pour (chat|chien)s?\b|per (gatti|cani)\b|kerze\b/i;

/** How well a word on the pack fits a word of an article: the same, or one inside the other («erdbeer» in «erdbeerjoghurt»). */
function fit(q: string, t: string): number {
  if (q === t) return 1;
  const [a, b] = q.length < t.length ? [q, t] : [t, q];
  if (a.length < 4 || SHOPS.has(a)) return 0;
  // «Gala» is not «Galak», but «Rinds» is «Rind» and «Rindfleisch» holds it
  if (a.length === 4 && b.length < 7) return b.startsWith(a) && /^(s|n|e|r|en|er)$/.test(b.slice(4)) ? 0.9 : 0;
  if (b.startsWith(a) || b.endsWith(a)) return a.length / b.length > 0.6 ? 0.9 : 0.7;
  if (a.length >= 5 && b.includes(a)) return 0.6;
  // one wrong letter in a long word
  if (a.length >= 6 && b.length - a.length <= 1) {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    let j = 0;
    while (j < a.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    if (i + j >= a.length - 1) return 0.8;
  }
  return 0;
}

/** Own brands that no other shop sells, and the shops' names. Only what is certain: a brand here outweighs the shop the visitor chose. */
const OWN: Record<StoreId, RegExp> = {
  migros: /\b(migros|m classic|mclassic|m budget|mbudget|m check|grill mi|anna ?s best|optigal|lilibiggs|bon chef|valflora|da emilio|farmer ?s best|v love|cornatur|aus der region fur die region)\b/,
  coop: /\b(coop|naturaplan|naturafarm|prix garantie|qualite prix|betty bossi|jamadu|pro montagna|zenbu)\b/,
  aldi: /\b(aldi|milfina|milsani|cucina nobile|saveurs suisses|retour aux sources|snack fun|le gusto|almare|golden seafood|golden bridge|mucci|grandessa|back family|asia green)\b/,
  lidl: /\b(lidl|qualite suisse|milbona|chef select|italiamo|dulano|culinea|maestade|gelatelli|kania|vitasia|snack day|cura porc|nixe|fromani)\b/,
  denner: /\b(denner|mmmh)\b/,
};
/** The shop the printed brand or name belongs to, null when it says nothing or several. */
export function packShop(pack: PackText): StoreId | null {
  const by = (text: string) => (Object.keys(OWN) as StoreId[]).filter((s) => OWN[s].test(norm(text)));
  const found = by(`${pack.brand ?? ""} ${pack.name ?? ""}`);
  // the labels only when brand and name are silent
  const shops = found.length ? found : by((pack.labels ?? []).join(" "));
  return shops.length === 1 ? shops[0] : null;
}
/** The shop the search goes by: the pack's own brand, else where the visitor is, else a brand only one shop carries (Alpina: Aldi), else what the model saw. */
function shopOf(pack: PackText, shops: Map<string, Set<StoreId>>): string | null {
  const printed = packShop(pack);
  if (printed) return printed;
  if (pack.inShop) return pack.inShop;
  const own = tokens(pack.brand ?? "").filter((t) => t.length > 3 && shops.get(t)?.size === 1);
  const found = new Set(own.map((t) => [...shops.get(t)!][0]));
  return found.size === 1 ? [...found][0] : pack.shop ?? null;
}

export function byName(index: ScanProduct[], others: OtherArticles, pack: PackText, max = 6): { hits: ProductHit[]; others: NonNullable<ProductResult["other"]>[] } {
  if (NOT_FOOD.test(`${pack.name ?? ""} ${pack.nameDe ?? ""}`)) return { hits: [], others: [] };
  const { variants, idf, shops } = prepare(index, others);
  const shop = shopOf(pack, shops), firm = !!(packShop(pack) ?? pack.inShop), seen = packSigns(pack);
  // words of the pack with their weight: the brand and the name say most
  const weight = new Map<string, number>();
  const add = (s: string | null | undefined, w: number) => {
    const toks = tokens(s ?? "");
    // «Fair Milk» on the pack, «Fairmilk» in the listing
    const joined = toks.slice(1).map((t, i) => toks[i] + t).filter((t) => idf.has(t));
    for (const t of [...toks, ...joined]) weight.set(t, Math.max(weight.get(t) ?? 0, w));
  };
  add(pack.brand, 1);
  add(pack.name, 1);
  add(pack.nameDe, T.nameDe);
  for (const w of pack.words ?? []) add(w, T.words);
  if (!tokens(`${pack.brand ?? ""} ${pack.name ?? ""} ${pack.nameDe ?? ""}`).length) return { hits: [], others: [] };
  for (const w of pack.labels ?? []) add(w, T.label);

  // per word of the pack: the words of the catalog it fits
  const fits = new Map<string, [string, number][]>(); // catalog word -> [pack word, fit]
  const german = new Set([...tokens(pack.nameDe ?? ""), ...tokens(pack.brand ?? "")]);
  const hasGerman = tokens(pack.nameDe ?? "").length > 0;
  const isGerman = (q: string) => [...german].some((g) => fit(q, g));
  const nameWords = new Set(tokens(pack.nameDe ?? "")), inName = new Set(tokens(pack.name ?? ""));
  let total = 0;
  for (const [q, w] of weight) {
    let rarest = 0;
    for (const [t, n] of idf) {
      let f = fit(q, t);
      if (!f) continue;
      // «Mozzarella» inside the rarer «Büffelmozzarella» says no more than «Mozzarella» itself
      if (f < 1 && idf.has(q)) f *= Math.min(1, idf.get(q)! / n);
      rarest = Math.max(rarest, f * n);
      (fits.get(t) ?? fits.set(t, []).get(t)!).push([q, f]);
    }
    // a word of the product name no article has («Shampoo») speaks against all of them; elsewhere it says nothing
    if (!rarest && (hasGerman ? nameWords.has(q) : inName.has(q))) rarest = T.unknown;
    // one that is not in the German name may be its translation and counts less
    total += (hasGerman && !isGerman(q) ? T.foreign : 1) * w * rarest;
  }
  if (!total) return { hits: [], others: [] };
  const brand = tokens(pack.brand ?? "").filter((t) => fits.has(t));
  const covered = (toks: string[]) => {
    let all = 0, hit = 0;
    for (const t of toks) {
      const n = idf.get(t)!;
      all += n;
      hit += n * Math.max(0, ...(fits.get(t) ?? []).map(([, f]) => f));
    }
    return hit / Math.max(all, T.full);
  };
  const byProduct = new Map<string, ProductHit>();
  const plain: NonNullable<ProductResult["other"]>[] = [];
  const packWords = new Set(weight.keys());
  for (const v of variants) {
    const toks = [...new Set([...v.label, ...v.own])];
    const got = new Map<string, number>();
    for (const t of toks) for (const [q, f] of fits.get(t) ?? []) got.set(q, Math.max(got.get(q) ?? 0, f * idf.get(t)!));
    if (!got.size) continue;
    let sum = 0;
    for (const [q, x] of got) sum += weight.get(q)! * x;
    // how much of the pack the article explains, and how much of the article the pack shows
    let score = T.pack * Math.min(1, sum / total) + (1 - T.pack) * Math.max(covered(v.own), 0.9 * covered(toks));
    const hasBrand = brand.some((b) => toks.some((t) => fit(b, t)));
    // shops sell one product under several own brands, and their lists often leave the brand out
    if (brand.length && !hasBrand) score *= shop === v.store ? T.own : T.brand;
    if (shop && shop !== v.store) score *= firm ? T.chosen : T.shop;
    // a sign on the pack: not the twin without it
    if (seen.length && v.product && shop === v.store && !seen.some((x) => hitSigns(v.product!, v.article).includes(x))) score *= T.sign;
    for (const m of MARKS) if (packWords.has(m) !== toks.includes(m)) score *= m === "bio" ? T.bio : m === "vegan" ? T.vegan : T.mark;
    // the pack shows every word of a telling name, brand included: that is enough, whatever else it says
    const sameMarks = [...MARKS].every((m) => packWords.has(m) === toks.includes(m));
    if (sameMarks && hasBrand && shop === v.store && v.own.length > 1 && v.own.reduce((n, t) => n + idf.get(t)!, 0) >= 7 && v.own.every((t) => fits.get(t)?.some(([, f]) => f >= 0.9)))
      score = Math.max(score, 0.5);
    if (!v.product) {
      if (score > 0.25) plain.push({ store: v.store, article: v.article, score });
      continue;
    }
    const old = byProduct.get(v.product.id);
    if (!old || score > old.score) byProduct.set(v.product.id, { product: v.product, article: v.article, score, brand: hasBrand });
  }
  return { hits: [...byProduct.values()].sort((a, b) => Math.round(50 * (b.score - a.score)) || byRating(a.product, b.product)).slice(0, max), others: plain.sort((a, b) => b.score - a.score) };
}

/** The pack as it names itself, the brand once. */
export function packTitle({ brand, name, nameDe }: PackText): string {
  const bare = (s: string) => norm(s).replace(/[^a-z0-9]/g, "");
  const n = (name || nameDe || "").trim();
  return !brand || bare(n).includes(bare(brand)) ? n : `${brand} ${n}`.trim();
}

/**
 * Brands that say themselves that all they make is plant-based. A barcode Open Food Facts knows without the vegan mark
 * is settled by them. Only checked ones: planted (eatplanted.com, «100% auf pflanzlicher Basis», read 2026-12-29).
 */
export const plantBrand = (brand?: string | null) => !!brand && /^planted\.?( foods)?$/i.test(brand.trim());

/** A percent the pack shows and the article does not, or two weights with none in common: another variety, or another size. */
function otherNumber(pack: PackText, article: string): boolean {
  const said = `${pack.name ?? ""} ${pack.nameDe ?? ""}`;
  return [/(\d+(?:[.,]\d+)?)\s*%/g, /(\d+(?:[.,]\d+)?)\s*(?:g|kg|ml|cl|dl|l)\b/gi].some((re) => {
    const read = (s: string) => [...s.matchAll(re)].map((m) => m[0].toLowerCase().replace(/\s/g, "").replace(",", "."));
    const [a, b] = [read(said), read(article)];
    // a percent names the variety: an article without it is not stated as that one. A weight only counts against another weight
    return a.length > 0 && (b.length > 0 || re.source.includes("%")) && !a.some((x) => b.includes(x));
  });
}

/** From this score on, and with the brand of the pack, a hit counts as sure. */
export const SURE = 0.6;

/** Not Prix Garantie: its entry rests on a logo seen on few flavours. The plain fruit yoghurt of each other own brand: the only entry a bare name «own brand, yoghurt, flavour» can be */
const PLAIN_YOGHURT: [RegExp, StoreId, string][] = [
  [/\b(m classic|mclassic)\b/, "migros", "Migros Joghurt"],
  [/\b(m budget|mbudget)\b/, "migros", "M-Budget Joghurt"],
  [/\bqualite (and )?prix\b/, "coop", "Qualité & Prix Joghurt"],
];
const YOGHURT = /^(jogh?urt|yogh?urt|yaourt|yogourt|iogurt|yoghourt)$/;
/** Flavours and the words around them, as `norm()` writes them. Anything else («bio», «grec», «protein», a brand) stops the rule. */
const FLAVOUR = new Set(
  ("abricot aprikose albicocca apricot ananas pineapple apfel pomme mela apple banane banana birne poire pera pear brombeer brombeere mure mora cassis " +
    "erdbeer erdbeere erdbeeren fraise fraises fragola strawberry himbeer himbeere framboise lampone raspberry heidelbeer heidelbeere myrtille myrtilles mirtillo blueberry " +
    "kirsche kirschen cerise cerises ciliegia cherry mango mangue pfirsich peche pesca peach passionsfrucht passion maracuja kiwi orange zitrone citron limone lemon limette " +
    "rhabarber rhubarbe rabarbaro zwetschge zwetschgen pruneau prugna feige figue fico kokos kokosnuss coco cocco coconut vanille vaniglia vanilla mokka moka mocca cafe caffe kaffee coffee " +
    "caramel karamell caramello schokolade schoko chocolat cioccolato chocolate haselnuss noisette nocciola hazelnut baumnuss noix nuss marroni marrons honig miel miele honey " +
    "waldbeere waldbeeren fruits bois rouges rote beeren fruechte fruchte frutti bosco melone melon zimt cannelle stracciatella " +
    "au aux a al alla la le les de du des d et e und and with mit con saveur").split(" "),
);

/**
 * A bare product name (from Open Food Facts, no photo) that says no more than an own brand, yoghurt and a flavour:
 * the entry of that brand's plain yoghurt. Flavours are not all recorded as article names, so the names alone miss them.
 */
export function ownYoghurt(index: ScanProduct[], pack: PackText): ScanProduct | null {
  // a photo can lack the German name, words and labels too: only the list of barcode names says so itself
  if (!pack.listed) return null;
  const brand = norm(pack.brand ?? ""), all = norm(`${pack.brand ?? ""} ${pack.name ?? ""}`);
  const own = PLAIN_YOGHURT.filter(([re]) => re.test(all));
  if (own.length !== 1) return null;
  const [re, store, label] = own[0];
  if (pack.inShop && pack.inShop !== store) return null;
  // the brand field names that brand, its shop, or nothing
  const clean = (t: string) => t.replace(re, " ").replace(/\b(migros|coop)\b/g, " ").replace(/\b\d+( ?x ?\d+)? ?(g|gr|ml|kg)\b/g, " ");
  if (clean(brand).trim()) return null;
  const toks = clean(norm(pack.name ?? "")).split(" ").filter(Boolean);
  if (!toks.some((t) => YOGHURT.test(t)) || !toks.every((t) => YOGHURT.test(t) || FLAVOUR.has(t))) return null;
  if (!toks.some((t) => FLAVOUR.has(t) && t.length > 2)) return null;
  return index.find((p) => p.s === store && p.l === label && !p.gone) ?? null;
}

/** The product on the pack: by its barcode if that is known, else by what the pack says. */
export function findProducts(index: ScanProduct[], others: OtherArticles, pack: PackText): ProductResult {
  const code = pack.barcode ? byBarcode(index, pack.barcode) : [];
  if (code.length) {
    // the same barcode in several shops: the one the pack names first
    const shop = packShop(pack) ?? pack.inShop ?? pack.shop;
    // each shop gives out its weighing codes itself: at another shop the same digits are another article
    const here = weighed(pack.barcode!) && (packShop(pack) ?? pack.inShop) ? code.filter((p) => p.s === shop) : code;
    const hits = here.map((product) => ({ product, article: product.l, score: 1, brand: true }));
    hits.sort((a, b) => Number(b.product.s === shop) - Number(a.product.s === shop) || byRating(a.product, b.product));
    // several articles, or no shop to tell whose code it is: what was read on the pack must agree
    if (weighed(pack.barcode!) && hits.length && (pack.name || pack.nameDe) && (hits.length > 1 || shop !== hits[0].product.s)) {
      const read = byName(index, others, pack, 16).hits.map((h) => h.product.id);
      const agree = hits.filter((h) => read.includes(h.product.id)).sort((a, b) => read.indexOf(a.product.id) - read.indexOf(b.product.id));
      if (agree.length) return { by: "barcode", hits: agree };
    } else if (hits.length) return { by: "barcode", hits };
  }
  const yoghurt = ownYoghurt(index, pack);
  if (yoghurt) return { by: "name", own: true, hits: [{ product: yoghurt, article: yoghurt.l, score: 1, brand: true }] };
  const { hits, others: plain } = byName(index, others, pack);
  const other: ProductResult["other"] = plain[0];
  const best = hits[0]?.score ?? 0;
  // an unrated article fits clearly better: name that one, and rated ones only if they come close
  const unrated = other && other.score >= T.min && other.score > best * T.other ? other : undefined;
  if (best < T.min && !unrated) return { by: null, hits: [] };
  const min = Math.max(T.min, unrated ? unrated.score * 0.85 : best * 0.8);
  return { by: "name", hits: hits.filter((h) => h.score >= min), other: unrated };
}

/** Whether a bare name, without a photo, settles it: more than one telling word, all found in a clear hit with the brand, and no close one with another rating. */
export function sureByName(pack: PackText, { hits, other, own }: ProductResult): boolean {
  if (own) return true;
  const [first, ...rest] = hits;
  const name = tokens(pack.name ?? "");
  if (other || !first?.brand || first.score < 0.7 || name.length < 2) return false;
  // «Abricots secs» are no apricot quark: every word must stand in the article
  const known = tokens(`${first.product.l} ${first.article}`);
  if (!name.every((q) => known.some((t) => fit(q, t)))) return false;
  // nor may the article be the bio one when the name does not say so
  const said = new Set(tokens(`${pack.brand ?? ""} ${pack.name}`));
  if ([...MARKS].some((m) => known.includes(m) !== said.has(m))) return false;
  return rest.every((h) => h.score < first.score * 0.9 || (h.product.p === first.product.p && h.product.k === first.product.k));
}

/** Whether the names alone settle it: a clear leader with the brand, no close rival with another rating. */
export function settled({ by, hits, other }: ProductResult): boolean {
  if (by === "barcode") return true;
  const [first, ...rest] = hits;
  if (other || !first || !first.brand || first.score < SURE) return false;
  return rest.every((h) => h.score < first.score * 0.93 || (h.product.p === first.product.p && h.product.k === first.product.k));
}

export interface Candidate {
  store: StoreId;
  article: string;
  /** null: an article without an entry */ hit: ProductHit | null;
}

/** The best articles for the second look (lib/choose.ts) when the names do not settle it. */
export function candidates(index: ScanProduct[], others: OtherArticles, pack: PackText): Candidate[] {
  const { hits, others: plain } = byName(index, others, pack, 16);
  return [
    ...hits.map((hit) => ({ store: hit.product.s, article: hit.article, hit })),
    ...plain.slice(0, 5).map((o) => ({ store: o.store, article: o.article, hit: null })),
  ];
}

/** How a candidate reads in the list: shop, article, and the entry it belongs to unless they share the name. */
export const candidateLine = ({ store, article, hit }: Candidate) => `${store}: ${article}${hit && hit.product.l !== article ? ` (${hit.product.l})` : ""}`;

/** The result after the second look. choice: position from 1, 0 when none fits, null without an answer (the names decide). */
export function withChoice(names: ProductResult, list: Candidate[], choice: number | null): ProductResult {
  if (choice == null) return names;
  if (choice === 0) return { by: null, hits: [], near: names.hits.slice(0, 3) };
  const c = list[choice - 1];
  if (!c) return names;
  if (!c.hit) return { by: "name", hits: names.hits, other: { store: c.store, article: c.article, score: 1 } };
  return { by: "name", hits: [c.hit, ...names.hits.filter((h) => h.product.id !== c.hit!.product.id)] };
}

/** What the page says about a pack: one product, or a question. */
export interface Verdict {
  /** false: the hits are shown as a question, without an answer */ sure: boolean;
  hits: ProductHit[];
  other?: ProductResult["other"];
  /** the pack belongs to another shop than the one chosen */ shop?: StoreId;
  /** the open question is whether the pack carries this sign */ sign?: Sign;
}
/** How careful: score needed, and how close a rival with another rating may come. Measured in research/scan-tests. */
export const LEVELS = { streng: { min: 0.62, rival: 0.8 }, mittel: { min: 0.52, rival: 0.88 }, locker: { min: 0.42, rival: 0.95 } };
const sameRating = (a: ScanProduct, b: ScanProduct) => a.p === b.p && a.f === b.f;

const value = (p: ScanProduct) => p.k !== "none" && (p.p ?? p.f) != null;
/** Labels that go beyond IP-SUISSE and the like: such an entry need not name the smaller sign too */
const HIGHER = /\b(bio|demeter|knospe|naturaplan|naturafarm|natura beef|natura veal|kagfreiland|silvestri)\b/;
const ABROAD = /\b(import|paraguay|uruguay|brasilien|argentin\w*|irish|irland|australien|deutschland|osterreich|ungarn|polen|frankreich|eu)\b/;
/** The same article but for the sign: one name holds all words of the other, with one more at most, or `exact`ly the same words. */
function sameThing(a: ProductHit, b: ProductHit, exact = false): boolean {
  const words = (h: ProductHit) => tokens((Object.values(SIGNS) as RegExp[]).reduce((t, re) => t.replace(re, " "), norm(h.article))).filter((t) => !SHOPS.has(t) && t !== "mclassic" && t !== "region");
  const [few, many] = [words(a), words(b)].sort((x, y) => x.length - y.length);
  // exact: word for word, but for an ending («Koteletts», «Kotelette»)
  if (exact) return few.length > 0 && few.length === many.length && few.every((q) => many.some((t) => Math.abs(q.length - t.length) <= 1 && fit(q, t) >= 0.8));
  return few.length > 0 && many.length - few.length <= 1 && few.every((q) => many.some((t) => fit(q, t) >= 0.8));
}

/** Whether the pack's own words carry this hit: the brand is the article's, and its name says more than the brand. */
function carried(index: ScanProduct[], others: OtherArticles, pack: PackText, hit: ProductHit): boolean {
  const { idf } = prepare(index, others);
  const printed = packShop(pack), brand = tokens(pack.brand ?? "");
  const article = tokens(hit.article), label = tokens(hit.product.l);
  const isBrand = (t: string) => brand.some((b) => fit(b, t) >= 0.9) || SHOPS.has(t);
  // another shop's own brand is another product; a brand the article does not carry too, unless it is the shop's own one
  if (printed && printed !== hit.product.s) return false;
  if (!printed && brand.length && !hit.brand) return false;
  // «M-Budget» on the pack and not in the article: the shops' lists often leave it out, so only the name can make up for it
  if (printed && !hit.brand && hit.score < 0.75) return false;
  // no brand to read: the shop must be known, or the name fit almost word for word
  const where = pack.inShop ?? pack.shop;
  if (!printed && !brand.length && hit.score < (where === hit.product.s ? 0.6 : 0.88)) return false;
  const said = [...tokens(pack.name ?? ""), ...tokens(pack.nameDe ?? "")];
  const more = tokens(pack.name ?? "").filter((t) => !isBrand(t));
  const share = (toks: string[]) => {
    const own = toks.filter((t) => !isBrand(t));
    // «Yakult», «Kiri»: the brand is the product
    if (!own.length) return 1;
    const sum = (l: string[]) => l.reduce((n, t) => n + (idf.get(t) ?? T.unknown), 0);
    return sum(own.filter((t) => said.some((q) => fit(q, t) >= 0.6))) / sum(own);
  };
  if (!more.length && label.some((t) => !isBrand(t))) return false;
  return Math.max(share(article), share(label)) >= 0.4;
}

/**
 * The answer to show. A wrong rating is worse than a question, so everything open becomes one.
 * ask: a question at most, because the second look was needed and did not answer, or the pack text is partly borrowed.
 */
export function verdict(index: ScanProduct[], others: OtherArticles, pack: PackText, result: ProductResult, choice: number | null, { level = "mittel", ask = false }: { level?: keyof typeof LEVELS; ask?: boolean } = {}): Verdict {
  const printed = packShop(pack);
  const shop = printed && pack.inShop && printed !== pack.inShop ? printed : undefined;
  if (result.by === "barcode") {
    const here = printed ?? pack.inShop, [first, ...others] = result.hits;
    const sure = !weighed(pack.barcode ?? "") || (!contested(pack.barcode!) && here === first.product.s && others.every((h) => sameRating(h.product, first.product)));
    return { sure, hits: sure ? result.hits : result.hits.slice(0, 3) };
  }
  if (result.other) {
    // an article without a value was picked by its name alone: with another number it is not stated as this product
    const other = otherNumber(pack, result.other.article) && packTitle(pack) ? { ...result.other, article: packTitle(pack) } : result.other;
    return { sure: false, hits: result.hits.slice(0, 3), other, shop };
  }
  const [first, ...rest] = result.hits;
  if (!first) return { sure: false, hits: result.near ?? [], shop };
  const { min, rival } = LEVELS[level];
  // the shop sells the same thing with and without a sign, and the sign decides the rating: only what was read on the pack counts
  const seen = packSigns(pack), has = (h: ProductHit) => hitSigns(h.product, h.article);
  const proven = has(first).some((x) => seen.includes(x));
  // the model names the law of the origin only when it saw an origin mark and no label
  const bare = !seen.length && (pack.labels ?? []).some((l) => /^(ch|eu).gesetzgebung/i.test(l));
  if (!proven) {
    const siblings = byName(index, others, pack, 16).hits.filter(
      (h) => h.product.id !== first.product.id && h.product.s === first.product.s && h.product.c === first.product.c && !sameRating(h.product, first.product),
    );
    // Swiss origin on the pack: an imported article is not it
    const abroad = (h: ProductHit) => ABROAD.test(norm(h.product.l));
    if (abroad(first) && (pack.labels ?? []).some((l) => /^ch.gesetzgebung/i.test(l)))
      return { sure: false, hits: [...siblings.filter((h) => !abroad(h)).slice(0, 2), first], shop };
    const own = has(first)[0];
    const twins = siblings.filter((h) => (own ? !has(h).length : has(h).length > 0) && h.score >= first.score * 0.65);
    // imported goods differ by more than the sign, organic ones too
    const words = (h: ProductHit) => new Set([...tokens(h.product.l), ...tokens(h.article)]);
    const kin = (h: ProductHit) => {
      const [x, y] = [words(first), words(h)];
      return abroad(h) === abroad(first) && [...MARKS].every((m) => x.has(m) === y.has(m)) && sameThing(first, h);
    };
    const twin = twins.find(kin);
    // no sign, only an origin mark: the twin without the sign, if there is just one rating for it and it is no guess
    const clear = twin && twin.product.k !== "estimate" && twins.every((h) => sameRating(h.product, twin.product) || !kin(h) || !sameThing(first, h, true));
    if (twin && clear && own && bare && !ask && sameThing(first, twin, true) && twin.score >= LEVELS[level].min && carried(index, others, pack, twin))
      return { sure: true, hits: [twin, ...result.hits.filter((h) => h !== first && h.product.id !== twin.product.id)], shop };
    if (twin && (own || !bare)) return { sure: false, hits: [first, twin], shop, sign: own ?? has(twin)[0] };
    if (own) return { sure: false, hits: result.hits.slice(0, 3), shop, ...(rest.length ? {} : { sign: own }) };
    // the pack shows a sign the entry does not have: another article, unless its own label asks for more
    if (seen.length && value(first.product) && !HIGHER.test(norm(`${first.product.l} ${first.article}`))) return { sure: false, hits: result.hits.slice(0, 3), shop };
  }
  const near = rest.filter((h) => !sameRating(h.product, first.product));
  const open = near.some((h) => h.score >= first.score * (choice ? rival + 0.07 : rival) && !(proven && !has(h).some((x) => seen.includes(x))) && carried(index, others, pack, h));
  if (ask || open || first.score < min || !carried(index, others, pack, first)) {
    const hits = result.hits.slice(0, 3);
    // the same rating for all: the one that adds no other kind first («Emmentaler & Le Gruyère» for a pack of Gruyère)
    const read = tokens(`${pack.name ?? ""} ${pack.nameDe ?? ""}`);
    const adds = (h: ProductHit) => {
      const parts = h.product.l.split(/\s*(?:&|\/|\bund\b)\s*/);
      return Number(parts.length > 1 && parts.some((p) => !tokens(p).some((t) => read.some((q) => fit(q, t)))));
    };
    if (read.length && hits.every((h) => sameRating(h.product, hits[0].product))) hits.sort((a, b) => adds(a) - adds(b));
    return { sure: false, hits, shop };
  }
  return { sure: true, hits: result.hits, shop };
}
