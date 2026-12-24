// «Höherer Wert»: a product with a clearly higher value of the same kind in the same shop, for the card of a scanned one.
// Pure, tested in scripts/test_products.mjs. It is advice: rather none than a crooked one, so everything unknown means none.
import { CATEGORIES, STORES, named as speaksOf, norm, welfareScore, type StoreId } from "./base";
import type { ScanProduct } from "./products";

/** Points out of 100 that make a difference worth a suggestion */
export const GAIN = 10;
/** Groups that are one kind of product as a whole: a chicken breast for a chicken breast */
const ONE_KIND = new Set(["beef", "veal", "pork", "chicken", "turkey", "lamb", "mayonnaise"]);
/** Groups with sorts that hold many things («Weichkäse», «Gebäck»): the names must share a word too */
const MIXED = new Set(["cheese", "bakery", "ready_meal", "snack", "asia", "soup_sauce", "sweets", "chocolate", "breaded", "ice_cream"]);
/** ... but not these: the sort alone says what it is */
const CLEAR = new Set("brie camembert mozzarella gruyere emmentaler raclette fondue feta parmesan gorgonzola cheddar appenzeller tilsiter gouda reibkaese tete-de-moine vacherin tomme bergkaese sbrinz zopf gipfeli pizza lasagne gnocchi rahmspinat nuggets cordon-bleu burger vanilleglace cornets".split(" "));
/** What someone needs or chose on purpose, and uses that differ: both must have it or neither */
const NEEDS = [
  /\b(laktosefrei\w*|lactose|aha|free from)\b/, /\bglutenfrei\w*\b/, /\b(high )?protein\b/, /\b(ziege\w*|geiss\w*|schaf\w*|buffel\w*|bufala)\b/, /\bvega(n|ne|nes)\b/,
  /\b(tiefgekuhlt|tiefkuhl\w*|tk)\b/, /\bchinoise\b/, /\b(\w*hackfleisch|gehacktes)\b/, /(tatar|tartar)\b/, /\bkondensmilch\b/, /\bricotta\b/, /\bmascarpone\b/, /\bflan\b/, /pulver\b/, /\bkos(ch|h)er\b/, /ohne zucker|zuckerfrei|sans sucre|sugar free/,
];
const MEAT = ["beef", "veal", "pork", "chicken", "turkey", "lamb"];
/**
 * What makes a product another thing although it shares sort and words: ready dough and biscuits, wafers and rice cakes, terrine and
 * cold cuts. Both must have it or neither, judged article by article. From a reading of all 1381 suggestions on 2026-12-25; the
 * verdicts are kept in scripts/fixtures/suggestions.json and held against every change (scripts/test_products.mjs).
 */
const KIND: [string[], RegExp][] = [
  [["charcuterie"], /stick|stic\b|stabli|stabchen|\w*pic\b|snack|bifi|jerky|biltong|steak strips|energy|baton de berger|hirtenstab|salamini|salanetti|malbunerli|znuni|sennenwurst/], [["charcuterie"], /landjager|salsiz/],
  [["charcuterie", "ready_meal"], /terrine|pastete\b|pasteten\b|\bpate\b/], [["charcuterie", "ready_meal"], /pastetli/], [["charcuterie", "ready_meal"], /rillettes/], [["charcuterie"], /riesen ?rohwurst/], [["charcuterie"], /roastbeef|englisch/],
  [["charcuterie"], /sulz|aspik/], [["charcuterie"], /schweinsbraten|kalbsbrust|braten\b/], [["charcuterie"], /siedfleisch/], [["charcuterie"], /pastrami/], [["charcuterie"], /pouletbrust|trutenbrust|(poulet|geflugel) cotto|cotto de poulet/],
  [["charcuterie"], /poulet mockli/], [["charcuterie"], /(geflugel|poulet|truten).*(salami|salametti)|salami.*(geflugel|poulet|truten)/], [["charcuterie"], /rippli|wadli|schinkli|schufeli|\bquick\b|schweinshals/], [["charcuterie"], /haxen/], [["charcuterie"], /tranchen/], [["charcuterie"], /bratwurst|schnecke/],
  [["charcuterie"], /weisswurst|weisswurste|siedwurst|siedwurste|kalberwurst/], [["charcuterie"], /schwarte|hauswurst/], [["charcuterie"], /berner wurst/], [["charcuterie"], /indisch/], [["veal", "breaded"], /brat\b/], [["charcuterie"], /schublig|stumpen|dagmerseller/], [["charcuterie"], /platte\b|teller\b/], [["charcuterie"], /rohess|trockenspeck|sudtiroler/],
  [["charcuterie"], /kochspeck|bratspeck/], [["charcuterie"], /wurfel/], [["charcuterie"], /guanciale/], [["charcuterie"], /backen\b/], [["charcuterie"], /carpaccio/], [["charcuterie"], /involtini/], [["charcuterie"], /salsiccia|luganigh/], [["charcuterie"], /leberwurst|\bfoie\b|kabiswurst/],
  [["charcuterie"], /mit kase|chaswurst|kasewurst/], [["charcuterie"], /spiess|mit speck/], ...[/paprika/, /curry/, /smoky/, /chili/, /pfeffer|pepe\b/, /knoblauch/, /truff|tartuf/, /fenchel/, /krauter/].map((re): [string[], RegExp] => [["charcuterie"], re]),
  [MEAT, /cevapcici|fleischvogel|hackbraten|spiess|im teig|\bbbq\b|gegart|pulled|saltimbocca|meat ?balls|verzehrfertig|piccata|stripe?s|nugget|crispy|delice|cordon|aufschnitt|gerauchert|gekocht|grilled|ballchen|wings/],
  [["beef"], /gemischt/], [["beef", "pork"], /pulled/], [["pork"], /spareribs/], [[...MEAT, "cheese", "ice_cream", "mayonnaise", "cream_butter", "cream_cheese"], /fettreduziert|\blight\b|\bleger\b|less tasty|halo top|balance|halbfett/], [["cream_butter"], /rapsol|\bbura\b|\brama\b|\bsoft\b/],
  [["breaded"], /gekocht|\bballs\b/], [["breaded", "ready_meal"], /quorn|tofu|seitan/], [["breaded"], /kase|cheese/], [["breaded"], /kebab/], [["breaded"], /bacon.*burger/],
  [["cheese"], /viertel ?laib|1 4 laib/], [["cheese"], /back ?camembert|zum backen/], [["cheese", "cream_butter", "cream_cheese"], /truff/], [["cheese"], /olive/], [["cheese"], /ecken\b/], [["cheese"], /mont d ?or/], [["cheese"], /meaux/], [["cheese"], /\bhot\b/], [["cheese"], /stick/],
  [["cheese"], /reibkase|gerieben|\brape\b|gratin|pizza|grattugiat/], [["cheese"], /kasekuchen/], [["cheese"], /tex mex/], [["cheese"], /paniert/], [["chocolate"], /\bnoir\b|zartbitter|dunkel|\bdark\b/], [["cheese"], /scamorza|gerauchert/], [["cheese"], /hobelkase/], [["cheese"], /aromatisiert|gefullt/], [["cheese"], /sbrinz|gran d ?oro|parmesan|parmigiano|\bgrana\b|grattugiat|parmino|extra hartkase/], [["cream_cheese"], /ananas|berry|feige|figue|preiselbeer/], [["cream_cheese", "cheese"], /ziger/], [["cream_cheese"], /meerrettich/], [["cream_cheese"], /krauter|herbes|\bail\b|knoblauch|tartare|cantadou/], [["cream_cheese"], /ring\b/],
  [["bakery"], /teig\b|fertigmischung/], [["bakery"], /reiswaffel|maiswaffel|\breis\b/], [["bakery"], /schok|schoggi|choc|kakao|cacao|nutella|milka|cailler|rocher|ovomaltine|brownie|toblerone/], [["bakery"], /mikado|crepe/], [["bakery"], /dinkel/], [["bakery"], /linzer/], [["bakery"], /gue?t?zliteig|mailanderli/], [["bakery"], /berliner|cupcake/], [["bakery"], /laugen/], [["bakery"], /gefullt|milk cream/], [["bakery"], /twist/], [["bakery"], /spitzbub|amaretti|makron|nestli/], [["bakery"], /grittibanz/], [["bakery"], /mignon|cremefullung/], [["bakery"], /stangeli|vollkorn/],
  [["chocolate"], /kopfli|kiss/], [["chocolate"], /teddy|samichlaus|wichtel|uberraschung|\bhase|figur|schoko bons/], [["chocolate"], /spane|streusel|kuverture|glasur/], [["chocolate"], /kirsch|williams|likor|alkohol/], [["chocolate"], /country|puffreis|tender|daim/], [["chocolate"], /cheesecake|strawberry|erdbeer/], [["chocolate"], /nuss|noisette|nuts|mandel|pista/], [["chocolate"], /mousse/], [["chocolate"], /dubai/],
  [["egg_products"], /lasagne/], [["egg_products"], /\bfrische?\b|\brana\b/], [["egg_products"], /fideli/],
  [["ice_cream"], /mokka|mocca|cafe|coffee|cappuccino|espresso/], [["ice_cream"], /solero|sorbet|exotic/], [["ice_cream"], /schok|choc|cacao|kakao|stracciatella|tartufo|brownie|cookie/], [["ice_cream"], /erdbeer|strawberry|fraise|himbeer|heidelbeer|amarena|mango/],
  [["milk"], /calcium|\bvita\b/], [["milk_drinks"], /ayran/], [["milk_drinks"], /kapsel|dolce gusto|pulver|\b300 g\b/], [["milk_drinks"], /energy|high protein|protein/],
  [["cream_butter"], /krauterbutter|cafe de paris/], [["cream_butter"], /zigerbutter/], [["cream_butter"], /bratbutter|ghee/], [["cream_butter"], /bratcreme|pflanzenol/], [["cream_butter"], /spray|spruh|\bdose\b|schlagrahm/], [["cream_butter"], /doppelrahm|creme double|double creme/], [["cream_butter"], /cremefine|kochcreme|zum kochen/], [["cream_butter"], /gesalzen|fleur de sel|demi sel|salee?\b|\bsalz/],
  [["yogurt_quark"], /griech|grecque|greek|suzme|yogos|oikos|lyttos/], [["yogurt_quark"], /crunchy|crisp|mix it|knusper/], [["yogurt_quark"], /smarties|twix|m ms|cookie|zum mischen/], [["yogurt_quark"], /cheesecake/], [["yogurt_quark"], /bowl/], [["yogurt_quark"], /kefir/], [["yogurt_quark"], /ayran/], [["yogurt_quark"], /benecol/], [["yogurt_quark"], /drink|aktifit|actimel|benecol|\byogi\b/], [["yogurt_quark"], /griess/], [["yogurt_quark"], /milchreis/], [["yogurt_quark"], /nesquik|schoko\w* petit/],
  [["mayonnaise"], /mayo|thomynaise|fitonnaise|hellmann/], [["mayonnaise"], /spezialitat|knoblauch|\bail\b/], [["mayonnaise"], /sauce|saucen|ketchup|sriracha|cocktail|tartare|remoulade|dressing/],
  [["eggs"], /eiweiss|flussig/], [["eggs"], /pic ?nic|picknick|gekocht|ostereier|snack/],
  [["snack", "breaded", "ready_meal", "sandwich"], /\b(chicken|ham|cheese)?burger\b/], [["snack"], /wasa|knacke/], [["snack"], /blevita|cracker/], [["snack"], /kase|gruyere|cheese|parmesan|parmigiano|tete de moine/], [["snack"], /\bchips\b/], [["snack", "ready_meal"], /platzli/], [["snack"], /champignon|spinat/], [["snack", "ready_meal"], /baguette|sandwich/],
  [["soup_sauce"], /genovese|basilico|verde/], [["soup_sauce"], /rosso|tomat/], [["soup_sauce"], /fladli/], [["soup_sauce"], /(knorr|bon chef|beutel).*supp/], [["soup_sauce"], /morchel/], [["soup_sauce"], /curry|thai|indi/],
  [["asia", "ready_meal"], /pad thai|nudel|noodle|chow mein/], [["ready_meal"], /toast/], [["ready_meal"], /maultasche/], [["ready_meal"], /gefullte? gnocchi|gnocchi gefullt|stuffed/], [["ready_meal"], /gratin/], [["ready_meal"], /cannelloni/], [["ready_meal"], /rosti/], [["ready_meal"], /salamino|diavola|crust salami/], [["ready_meal"], /\bmini|picc|backstation/], [["ready_meal"], /pastetenfullung/],
];
/** Tinned ravioli are no fresh ones */
const TIN = /napoletana|bolognese|tomatensauce|\bhero\b|dose/;
/** Only one direction: a target that says one cut, or a whole bird, for someone who holds the same */
const CUTS = [/braten\b/, /\bfilet/, /spareribs/, /voressen/, /geschnetzelt/, /\bganz\b/];
/** Yoghurt and quark: plain, or with fruit or sugar */
const PURE = /\b(natur|nature|naturjoghurt|magerquark|halbfettquark|rahmquark|speisequark|suzme|bifidus nature)\b/;
const SWEET = /frucht|frucht|erdbeer|himbeer|heidelbeer|waldbeer|beere|kirsch|pfirsich|peach|peche|cherry|aprikose|mango|ananas|banane|feige|honig|zitron|citron|vanille|vanilla|schok|choco|mokka|mocca|moka|caramel|haselnuss|nuss|kokos|stracciatella|birchermuesli|crunchy|duo|yogi|aktifit|benecol|spass|premium|genuss|liebling|topfencreme|quark ?creme|kreationen|nesquik|melba|toni|london/;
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
const FLAVOUR = /mango|zwiebel|mocca|mokka|knoblauch|paprika|truffel|curry|chili|krauter/;
/** Words that say nothing about the kind */
const PLAIN = new Set("bio migros coop aldi lidl denner classic naturaplan naturafarm prix garantie budget qualite suisse schweiz schweizer region aus der die und mit von in g ca stuck ip original halbhartkase saint scheiben scheibe portion dop aop igp mild surchoix assortiert emmi milbona milsani betty bossi kambly best anna annas hero knorr thomy chef select mmmh findus bell sauce saucen biscuits biscuit cake glace rahmglace stiel becher milch chicken poulet speck rind schwein schinken tiefgekuhlt bonheur fixfertig frisch mini free from high protein fine food finest cuisine gourmet natura terra alnatura prix qualite sapori italia italiano guetzli waffeln haselnuss la les des alla con al".split(" "));

/** one spelling for yoghurt */
const text = (s: string) => norm(s).replace(/\b(jogurt|yogurt|yogourt|yoghurt|yoghourt|jogourt)/g, "joghurt");
const words = (s: string) => text(s).split(" ").filter((w) => w.length > 2 && !PLAIN.has(w) && !/^\d/.test(w));
const ownSorts = new Map(CATEGORIES.map((c) => [c.id, new Set((c.sorts ?? []).map((s) => s.id))]));
/** Shown to be sold in every branch now (`v`), and with a proven value */
const offered = (p: ScanProduct) => !!p.v && !p.gone && p.k !== "estimate" && p.k !== "none" && p.k !== "plant" && p.p != null && !/^Aus der Region\b/.test(p.l);

function sameKind(a: ScanProduct, b: ScanProduct, article: string, loose = false): boolean {
  if (a.c !== b.c) return false;
  // meat for meat of the same animals, meatless for meatless
  // («other»: game, horse, duck, gelatine ... which one is not said)
  if (!a.m || !b.m || /other/.test(a.m + b.m) || (a.m === "-") !== (b.m === "-")) return false;
  // who buys pork may get a salami with beef in it too, not one of beef only
  const meats = a.m.split(" "), fits = (x: string) => meats.includes(x) || (x === "beef" && meats.includes("pork") && a.c === "charcuterie");
  if (!b.m.split(" ").every(fits) || !b.m.split(" ").some((x) => meats.includes(x))) return false;
  const said = norm(article), named = ANIMALS.filter(([re]) => re.test(said)).map(([, m]) => m);
  if (named.length && a.m !== "-" && !b.m.split(" ").some((x) => named.includes(x))) return false;
  // named after beef or poultry alone («Rindsalami»): who avoids pork gets none
  if (named.length && named.every((x) => ["beef", "chicken", "turkey"].includes(x)) && b.m.includes("pork")) return false;
  if (!named.length && a.m !== "-" && MEATLESS.test(said)) return false;
  if (a.c === "eggs") return !!a.o?.includes("gekochte-eier") === !!b.o?.includes("gekochte-eier");
  if (a.c === "milk" && CREAM.test(norm(`${a.l} ${article}`)) !== CREAM.test(norm(b.l))) return false;
  const own = ownSorts.get(a.c)!, sorts = (p: ScanProduct) => (p.o ?? []).filter((s) => own.has(s));
  if (ONE_KIND.has(a.c)) return !(a.o ?? []).length === !(b.o ?? []).length && (a.o ?? []).every((s) => b.o?.includes(s));
  // ice cream on a stick is no tub
  if (a.c === "ice_cream" && !sorts(b).every((s) => a.o?.includes(s))) return false;
  // all its sorts: a goat's cheese to spread is not any cheese to spread
  const mine = sorts(a), asked = loose ? mine.filter((s) => speaksOf(s, article)) : mine;
  // a soft tomme is no semi-hard one
  if (loose && a.o?.includes("weichkaese") && !b.o?.includes("weichkaese")) return false;
  return asked.length > 0 && asked.every((s) => b.o?.includes(s));
}

/** Which of the things of KIND a text names. A bundle («Salametti und Sticks») is a snack stick only when each of its parts is one. */
const real = (n: string) => /[a-z]{3}/.test(text(n).replace(/\b(ca|stuck|g|kg|ml|cl|dl)\b/g, ""));
const flags = (p: ScanProduct, name: string) => {
  // a name that says nothing about it («Primana Poulet») is what all its articles are
  const all = name === p.l ? (p.n ?? []).filter((n) => real(n) && !/Aus der Region/.test(n)).map(text) : [];
  const has = (re: RegExp) => re.test(text(name)) || (all.length > (p.c === "cream_cheese" ? 0 : 1) && all.every((n) => re.test(n))) || (p.c === "yogurt_quark" && !/,| und /.test(p.l) && re.test(text(p.l)));
  return (
    KIND.map(([cats, re], i) => (!cats.includes(p.c) ? "" : (i === 0 || re.source === "wurfel" ? (name === p.l ? name.split(/,| und /) : [name]).every((x) => re.test(text(x))) : has(re)) ? "1" : "0")).join("") +
    (p.o?.includes("ravioli") ? Number(has(TIN)) : "")
  );
};
const ORGANIC = /\bbio\b|\borganic\b|demeter|retour aux sources|knospe/;
/** «Natur», «Frucht», both or unknown: of one article, or of all when the entry's name leaves it open */
function taste(p: ScanProduct, name: string): Set<string> {
  const of = (t: string) => [...(PURE.test(t) ? ["pure"] : []), ...(SWEET.test(t) ? ["sweet"] : [])];
  const own = of(text(name));
  return new Set(own.length ? own : (p.n ?? []).flatMap((n) => of(text(n))));
}

export interface Better {
  /** words in common with the scanned one */ like: number;
  product: ScanProduct;
  /** the article to name, the entry's own name unless a need decides */ name: string;
  /** the scanned value is a minimum or our assignment: the other one has a higher value, but is not proven to be better */ assumed: boolean;
}

const DAIRY = new Set(["cheese", "milk", "yogurt_quark", "cream_cheese"]);
/** Worth another shop: a good value, not a little less bad */
const FAR = 55;
/** Where the own shop has nothing and the value is low: the same question in the other shops, the highest value wins. */
export function betterElsewhere(index: ScanProduct[], product: ScanProduct, article = product.l): Better | null {
  if (product.p == null || welfareScore(product.p) >= 50) return null;
  const all = STORES.filter((s) => s.id !== product.s).flatMap((s) => betterOption(index, product, article, s.id) ?? []).filter((b) => welfareScore(b.product.p!) >= FAR);
  const top = Math.max(...all.map((b) => welfareScore(b.product.p!)));
  return all.filter((b) => welfareScore(b.product.p!) >= top - 12).sort((a, b) => b.like - a.like || a.product.p! - b.product.p! || Number(!!b.product.i) - Number(!!a.product.i))[0] ?? null;
}

/** The better one to show, null when there is none. article: the name the scan found, tells the closest among several. */
export function betterOption(index: ScanProduct[], product: ScanProduct, article = product.l, shop: StoreId = product.s, loose = false): Better | null {
  // Fish has no score or another scale. Baby food depends on the age. An organic product whose origin nobody states may well be
  // better than what it is compared with; so may a minimum: then what the STS once gave the label itself (`q`) must be topped too.
  if (product.p == null || ["none", "plant"].includes(product.k) || product.c === "baby") return null;
  const assumed = product.k === "estimate" || product.k === "floor", mine = Math.max(welfareScore(product.p), product.q ?? 0), asked = norm(`${product.l} ${article}`);
  if (OFFAL.test(asked)) return null;
  if (product.k === "estimate" && /\bbio\b|\borganic\b/.test(asked)) return null;
  // on the name itself; a bundle («UHT, Magermilch und laktosefrei») has a need only when each of its parts has it
  const parts = article === product.l ? article.split(/,| und /).map(norm) : [norm(article)];
  const needs = NEEDS.map((re) => parts.every((t) => re.test(t)) || (parts.length === 1 && re.test(asked))), needed = needs.some(Boolean);
  const mineFlags = flags(product, article), organic = ORGANIC.test(asked), mixedYog = product.c === "yogurt_quark" && !(product.o ?? []).some((x) => ["pudding", "petit-suisse", "tiramisu", "mousse", "panna-cotta"].includes(x));
  const mineTaste = mixedYog ? taste(product, article) : null, askedText = text(article);
  // «Primana Poulet» holds nuggets, wings and cordon bleu: which one is meant is not known
  const ready = /cordon|nugget|wings|crispy|paniert|gewurzt|mariniert|verzehrfertig|gegart|gekocht/;
  if (MEAT.includes(product.c) && article === product.l && !ready.test(text(article)) && (product.n ?? []).length > 1 && product.n!.filter((n) => ready.test(text(n))).length * 2 >= product.n!.length) return null;
  /** Its names that are the same thing as the scanned one, the entry's own name first */
  const articles = (p: ScanProduct) =>
    [p.l, ...(p.n ?? [])].filter((n) => {
      if (/Aus der Region/.test(n) || !real(n)) return false;
      if (!NEEDS.every((re, i) => (needs[i] ? re.test(norm(`${p.l} ${n}`)) : !re.test(norm(p.l)) && !re.test(norm(n))))) return false;
      if (flags(p, n) !== mineFlags) return false;
      if (MEAT.includes(p.c) && CUTS.some((re) => re.test(text(n)) && !re.test(askedText))) return false;
      if (!mineTaste?.size) return true;
      const t = taste(p, n);
      return !t.size || [...t].some((x) => mineTaste.has(x));
    });
  const said = words(`${product.l} ${article}`);
  const same = (x: string, y: string) => x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x) || x.endsWith(y) || y.endsWith(x)));
  const alike = (n: string) => said.filter((w) => words(n).some((x) => same(w, x))).length;
  const pudding = product.o?.includes("pudding") && !product.o.some((x) => /joghurt|quark|kefir|skyr/.test(x));
  const clear = (product.o ?? []).some((x) => CLEAR.has(x));
  const found = index
    .filter((p) => p.s === shop && p.id !== product.id && offered(p) && welfareScore(p.p!) >= mine + GAIN && sameKind(product, p, article, loose))
    .filter((p) => (!organic || ORGANIC.test(text(`${p.l} ${(p.n ?? []).join(" ")}`))) && !(pudding && p.o?.some((x) => x === "joghurt" || x === "kefir")))
    .map((p) => {
      const names = articles(p).map((n) => ({ n, like: alike(n) }));
      // the entry's own name when it is the same thing, else the article that is
      const best = names[0]?.n === p.l && !needed ? names[0] : [...names].sort((a, b) => b.like - a.like || a.n.length - b.n.length)[0];
      return best && { p, value: welfareScore(p.p!), like: Math.max(...names.map((x) => x.like)), name: best.n };
    })
    .filter((x): x is NonNullable<typeof x> => !!x && (!MIXED.has(product.c) || clear || x.like > 0));
  const top = Math.max(...found.map((x) => x.value));
  const odd = (x: { p: ScanProduct }) => Number(FLAVOUR.test(norm(x.p.l)) && !FLAVOUR.test(asked));
  // near the best a plain one, the one most like it, then the higher value; among equals the one with a photo
  const [first] = found.filter((x) => x.value >= top - 12).sort((a, b) => odd(a) - odd(b) || b.like - a.like || b.value - a.value || Number(!!b.p.i) - Number(!!a.p.i) || a.p.l.localeCompare(b.p.l, "de"));
  // who buys mixed mince can take that of beef, where there is no better mixed one
  if (!first && product.c === "beef" && /hackfleisch gemischt/.test(askedText)) return betterOption(index, product, "Rindshackfleisch", shop);
  // several sorts («Gruyère» with grated one): in its own shop the one its name speaks of is enough, for a value that is worth it.
  // Not for bundles of different things («Würste und Speck»); two cheeses or milks are close enough
  if (!first && !loose && shop === product.s && (product.o ?? []).length > 1 && (DAIRY.has(product.c) || !/,| und /.test(article))) {
    const b = betterOption(index, product, article, shop, true);
    return b && welfareScore(b.product.p!) >= 40 ? b : null;
  }
  return first ? { product: first.p, name: first.name, assumed, like: first.like } : null;
}
