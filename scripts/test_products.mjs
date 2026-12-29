// Tests of the photo scanner's product search on the real index: node scripts/test_products.mjs
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import ts from "typescript";

const tmp = mkdtempSync(join(tmpdir(), "tierwohl-products-"));
try {
  writeFileSync(join(tmp, "taxonomy.json"), readFileSync("lib/taxonomy.json"));
  for (const f of ["base", "products", "better", "compare"]) {
    const js = ts.transpileModule(readFileSync(`lib/${f}.ts`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, `${f}.mjs`), js.replace(/from "\.\/(base|products)"/g, 'from "./$1.mjs"').replace('from "./taxonomy.json"', 'from "./taxonomy.json" with { type: "json" }'));
  }
  const { findProducts, byBarcode, validBarcode, saysVegan, sureByName, settled, candidates, candidateLine, withChoice, verdict, packShop } = await import(pathToFileURL(join(tmp, "products.mjs")).href);
  const raw = readFileSync("data/scan-products.json"), rawOthers = readFileSync("data/scan-others.json");
  const index = JSON.parse(raw), others = JSON.parse(rawOthers);
  const find = (pack) => findProducts(index, others, pack);

  // barcodes
  assert(validBarcode("4006381333931") && validBarcode("96385074") && !validBarcode("4006381333932"));
  assert(!validBarcode("123"), "too short");
  const withCode = index.filter((p) => p.e?.some((e) => e.length === 13 && e[0] !== "2" && validBarcode(e)));
  assert(withCode.length > 1500, "entries with a barcode");
  for (const p of withCode.slice(0, 300)) {
    const code = p.e.find((e) => e.length === 13 && e[0] !== "2" && validBarcode(e));
    const r = find({ barcode: code });
    assert.equal(r.by, "barcode");
    assert(r.hits.some((h) => h.product.id === p.id), `${code} finds ${p.l}`);
    const wrong = code.slice(0, 12) + ((Number(code[12]) + 1) % 10);
    assert.equal(byBarcode(index, wrong).length, 0, "wrong check digit");
  }

  // goods sold by weight: every price has its own code, the first seven digits name the article (pack of 2026-12-29)
  for (const code of ["2170873010951", "2170873008903"]) {
    const r = find({ barcode: code, inShop: "coop" });
    assert.equal(r.by, "barcode", code);
    assert.deepEqual(r.hits.map((h) => h.product.l), ["Coop Poulet Schweiz"], code);
    assert(verdict(index, others, { barcode: code, inShop: "coop" }, r, null).sure, code);
  }

  // names under this code speak of crevettes and of Emmentaler: a question, never a value from the code alone
  for (const shop of ["coop", "migros"]) {
    const pack = { barcode: "2131085000004", inShop: shop }, check = [0,1,2,3,4,5,6,7,8,9].map((d) => pack.barcode.slice(0, 12) + d).find(validBarcode);
    const r = find({ ...pack, barcode: check });
    if (r.by === "barcode") assert(!verdict(index, others, { ...pack, barcode: check }, r, null).sure, `contested ${shop}`);
  }

  // vegan by photo takes two signs: the mark and the word
  assert(saysVegan({ name: "Vegane Mühlen Salami", labels: ["V-Label vegan"] }));
  assert(saysVegan({ name: "Mühlen Salami", labels: ["Vegan"] }, "Rügenwalder Mühle Salami vegan"));
  assert(!saysVegan({ name: "Vegane Salami", labels: [] }));
  assert(!saysVegan({ name: "Veggie Salami", labels: ["V-Label vegetarisch"] }));
  assert(!saysVegan({ name: "Salami", labels: ["Vegan"] }));

  // front of the pack: [what was read, shop and part of the label of the first hit]
  const cases = [
    [{ shop: "coop", brand: "Naturaplan", name: "Bio Skyr Heidelbeere", nameDe: "Bio-Skyr Heidelbeere", words: ["Bio", "Skyr"] }, "coop", "Naturaplan Bio Skyr"],
    [{ shop: "aldi", brand: "Crane", name: "High Protein Milk Drink", nameDe: "Proteinmilchgetränk", words: ["laktosefrei"] }, "aldi", "Crane High Protein Milk Drink"],
    [{ shop: "migros", brand: "M-Classic", name: "Kalbfleischwurst", nameDe: "Kalbfleischwurst geschnitten", words: [] }, "migros", "Kalbfleischwurst"],
    [{ shop: "denner", brand: "Denner", name: "Pappardelle", nameDe: "Eier-Pappardelle", words: [] }, "denner", "Pappardelle"],
    [{ shop: null, brand: "Hellmann's", name: "Real", nameDe: "Mayonnaise", words: [] }, null, "Hellmann's"],
  ];
  for (const [pack, shop, label] of cases) {
    const h = find(pack).hits[0];
    assert(h && h.product.l.includes(label) && (!shop || h.product.s === shop), `${pack.name}: ${h?.product.s} ${h?.product.l}`);
  }
  // an article without a rating is named, not swapped for a neighbour
  const rice = find({ shop: "migros", brand: "Migros", name: "Basmati Duftreis", nameDe: "Basmatireis", words: [] });
  assert.equal(rice.hits.length, 0);
  assert.match(rice.other.article, /Basmati/);
  // a short word is not the start of another one: an apple is no Galak
  for (const pack of [{ shop: "coop", name: "Gala", nameDe: "Gala Äpfel", words: ["Schweiz"] }, { name: "Apfel Gala" }])
    assert(!find(pack).hits.some((h) => /galak/i.test(h.product.l)), "Gala is not Galak");
  // but its inflections are the same word
  assert.match(find({ shop: "migros", name: "Cevapcici", nameDe: "Rind-Cevapcici" }).hits[0].product.l, /Migros.*Cevapcici/);
  assert.equal(find({ shop: "coop", name: "Cipollata", nameDe: "Kalb Cipollata", words: ["Kalb"] }).hits[0].product.s, "coop");
  // a name read in three languages
  assert.equal(find({ shop: "denner", brand: "Denner", name: "Landjäger Gendarmes Gendarmini", nameDe: "Landjäger (geräucherte Rohwurst)", words: ["geräuchert", "Schwein", "Rind"] }).hits[0]?.product.l, "Denner Landjäger");
  // no German name read: the other words still count in full; a vegan one is not the meat
  for (const pack of [{ name: "Shampoo Milk & Honey" }, { name: "Waschmittel Color" }, { name: "Katzenfutter Rind", nameDe: "Katzenfutter Rind" }])
    assert.deepEqual(find({ shop: "coop", brand: "Coop", nameDe: null, words: [], ...pack }), { by: null, hits: [] }, pack.name);
  assert(!find({ shop: "denner", brand: "Denner", name: "Vegane Landjäger", nameDe: "Vegane Landjäger", words: ["vegan"] }).hits.length, "vegan Landjäger");
  assert(find({ shop: null, brand: "Hellmann's", name: "Real", nameDe: "Mayonnaise", words: ["Real"] }).hits.every((h) => h.score <= 1));
  // the shop the visitor chose counts more than the one the model saw
  for (const inShop of ["coop", "migros", "denner"])
    assert.equal(find({ shop: "aldi", inShop, brand: null, name: "Mozzarella", nameDe: "Mozzarella" }).hits[0]?.product.s, inShop);
  // a plain name is not the special one that contains it
  assert.doesNotMatch(find({ inShop: "coop", brand: null, name: "Mozzarella", nameDe: "Mozzarella" }).hits[0].product.l, /büffel/i);
  // a brand only one shop carries tells the shop, whatever the model guessed
  assert.equal(find({ shop: "migros", brand: "Milbona", name: "Mozzarella", nameDe: "Mozzarella" }).hits[0]?.product.s, "lidl");
  // names in French, Italian and English, as they stand in Open Food Facts
  for (const [name, word] of [["Beurre", /butter/i], ["Yogourt aux fraises", /erdbeer|joghurt/i], ["Prosciutto cotto", /schinken|prosciutto cotto/i], ["Crème entière", /rahm/i], ["Chicken nuggets", /nugget/i]])
    assert.match(JSON.stringify(find({ inShop: "coop", brand: null, name }).hits.slice(0, 1).map((h) => [h.product.l, h.article])), word, name);
  // words that change their meaning together, or with an accent
  for (const [name, inShop, word] of [["Blanc de poulet", null, /poulet|chicken/i], ["Blanc de poulet", "coop", /poulet/i], ["Poulet pané", "coop", /poulet|chicken/i], ["Cream Cheese", "coop", /frischk/i], ["Vanilla Ice Cream", "coop", /glac|ice cream|eis/i]]) {
    const r = find({ inShop, brand: "Coop", name });
    assert(!r.other && word.test(`${r.hits[0]?.product.l} ${r.hits[0]?.article}`), `${name}: ${r.other?.article ?? r.hits[0]?.product.l}`);
  }
  for (const name of ["Shampoing au lait et miel", "Crème pour les mains au lait"]) assert.equal(find({ brand: "Coop", name }).by, null, name);
  // an unrated article with another percent is not stated as the product on the pack
  const choc = { brand: "Lindt", name: "Excellence 78% Cocoa", nameDe: "Dunkle Schokolade 78% Kakao", inShop: "coop" };
  assert.equal(verdict(index, others, choc, find(choc), null).other?.article, "Lindt Excellence 78% Cocoa");
  // the pure cheese before the mix, when the rating is the same
  const gruyere = { brand: "Le Gruyère", name: "Le Gruyère gerieben", nameDe: "Gruyère gerieben", labels: ["AOP"], inShop: "migros" };
  assert.doesNotMatch(verdict(index, others, gruyere, find(gruyere), null).hits[0].product.l, /Emmentaler/);
  // an own brand, yoghurt and a flavour is that brand's plain yoghurt; anything more stops the rule
  const bare = (brand, name, inShop = "migros") => find({ brand, name, inShop, listed: true });
  assert.equal(bare("M-Classic", "Yogourt pomme et mangue").hits[0]?.product.l, "Migros Joghurt");
  assert(bare("M-Classic", "Yogourt myrtille").own && sureByName({ name: "Yogourt myrtille" }, bare("M-Classic", "Yogourt myrtille")));
  assert.equal(bare("Qualité & Prix", "Jogurt Ananas", "coop").hits[0]?.product.l, "Qualité & Prix Joghurt");
  for (const [brand, name] of [["Migros", "Yogourt mangue"], ["M-Classic", "Bio Yogourt mangue"], ["M-Classic", "Yogourt à la grecque fraise"], ["M-Classic", "Skyr yogourt fraise"], ["M-Classic", "Yogourt brebis moka"], ["M-Classic", "Yogourt nature"], ["M-Classic Bio", "Yogourt fraise"], ["Elsa", "Yogourt fraise M-Classic"], ["Prix Garantie", "Jogurt Myrtille"], ["M-Classic", "Yogourt drink fraise"]])
    assert(!bare(brand, name).own, `${brand} ${name}`);
  assert(!find({ brand: "M-Classic", name: "Joghurt Erdbeer", words: [], labels: [], inShop: "migros" }).own, "not for a photo");
  assert(!bare("M-Classic", "Yogourt fraise", "coop").own, "another shop");
  // only a clear hit does without a photo
  const sure = (pack) => sureByName(pack, find(pack));
  assert(sure({ name: "Torino Lait", brand: "Torino" }) && sure({ name: "Mini Landjäger Scharf", brand: "Bell" }));
  for (const [name, brand] of [["Sel marin avec herbes et épices", "M Classic"], ["Gingerbread décoration", "Dr. Oetker"], ["Sodium bicarbonate", "Dr. Oetker"], ["Abricots secs", "Qualité & Prix"], ["Saumon", "Coop"], ["Appenzeller Mostbröckli", "Migros"]])
    assert(!sure({ name, brand }), `${name} needs a photo`);
  // names for barcodes without an entry: split by the last two digits, none of them known to the index
  const known = new Set(index.flatMap((p) => p.e ?? []).map((e) => e.replace(/^0+/, "")));
  let codes = 0;
  for (let i = 0; i < 100; i++) {
    const key = String(i).padStart(2, "0"), part = JSON.parse(readFileSync(`public/strichcodes/${key}.json`));
    for (const [code, [name, brand]] of Object.entries(part)) {
      codes++;
      if (!code.endsWith(key) || !/^[1-9]\d+$/.test(code) || !name || typeof brand !== "string" || known.has(code)) assert.fail(`${key}.json: ${code} ${name}`);
    }
  }
  assert(codes > 50000, `${codes} names`);
  // without a brand that fits, a hit is marked as approximate
  assert(find({ name: "Meersalz" }).hits.every((h) => !h.brand));
  assert(find(cases[1][0]).hits[0].brand);
  // barcodes: the full code before the first digits, the worse rating first among equals
  assert.deepEqual(find({ barcode: "2131085003704" }).hits.map((h) => h.product.l), ["Qualité & Prix MSC Crevetten"]);
  for (const code of new Set(index.flatMap((p) => p.e ?? []).filter(validBarcode))) {
    const hits = find({ barcode: code }).hits.filter((h) => !h.product.gone);
    for (let i = 1; i < hits.length; i++) assert((hits[i - 1].product.p ?? 0) >= (hits[i].product.p ?? 0), `${code}: worse rating first`);
  }
  // weighing labels: the first seven digits name the article, price or weight follow
  const ean = (d) => d + ((10 - ([...d].reduce((n, x, i) => n + x * (i % 2 ? 3 : 1), 0) % 10)) % 10);
  const weighed = index.flatMap((p) => (p.e ?? []).filter((e) => e.length === 13 && e[0] === "2" && !e.startsWith("2000000")).map((e) => [p, e]));
  assert(weighed.length > 400);
  for (const [p, e] of weighed) assert(find({ barcode: ean(`${e.slice(0, 7)}01234`), inShop: p.s }).hits.some((h) => h.product.id === p.id), `${e}: with a price`);
  assert.equal(byBarcode(index, ean("200000001234")).length, 0, "the filler code names nothing");
  // entries without a page of their own carry their basis and source with them
  for (const p of index) if (p.gone && p.p != null) assert(p.u && (p.r || p.t), `${p.id} ${p.l}: basis and source`);
  // the second look: only when the names leave it open
  assert(settled(find({ barcode: withCode[0].e[0] })) && settled(find(cases[0][0])), "clear hits need no second look");
  const open = { name: "Mozzarella", nameDe: "Mozzarella" }, names = find(open), list = candidates(index, others, open);
  assert(!settled(names) && !settled(rice) && !settled(find({})), "no brand, no entry, nothing found: open");
  assert(list.length > 5 && list.length <= 21, `${list.length} candidates`);
  assert.equal(candidates(index, others, {}).length, 0, "nothing read, nothing to ask");
  assert(list.every((c) => /^(migros|coop|aldi|lidl|denner): \S/.test(candidateLine(c)) && candidateLine(c).length <= 220));
  for (const p of index) for (const n of p.n ?? []) assert(`${p.s}: ${n} (${p.l})`.length <= 220, `${p.id}: line cut by the route`);
  assert.equal(withChoice(names, list, null), names, "no answer: the names decide");
  assert.equal(withChoice(names, list, 99), names, "a number outside the list is no answer");
  const third = withChoice(names, list, 3);
  assert.equal(third.hits[0].product.id, list[2].hit.product.id);
  assert.equal(new Set(third.hits.map((h) => h.product.id)).size, third.hits.length, "no product twice");
  const none = withChoice(names, list, 0);
  assert(!none.by && !none.hits.length && !none.other && none.near.length > 0, "none fits: only a question");
  const plainAt = list.findIndex((c) => !c.hit);
  if (plainAt >= 0) assert.equal(withChoice(names, list, plainAt + 1).other.article, list[plainAt].article);
  const riceList = candidates(index, others, { shop: "migros", brand: "Migros", name: "Basmati Duftreis", nameDe: "Basmatireis" });
  const riceAt = riceList.findIndex((c) => !c.hit);
  assert(riceAt >= 0 && withChoice(rice, riceList, riceAt + 1).other.article === riceList[riceAt].article, "an article without an entry can be chosen");
  {
    const js = ts.transpileModule(readFileSync("lib/choose.ts", "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, "choose.mjs"), js.replace(/^import Anthropic.*$/m, "const Anthropic = class {};"));
    const { readChoice, chooseRequest, MAX_CANDIDATES } = await import(pathToFileURL(join(tmp, "choose.mjs")).href);
    const says = (text, stop_reason = "end_turn") => readChoice({ stop_reason, content: [{ type: "thinking" }, { type: "text", text }] }, 5);
    assert.deepEqual([says('{"number":5}'), says('{"number":0}'), says('{"number":6}'), says('{"number":-1}'), says("5"), says(""), says('{"number":2}', "refusal"), says('{"number":2}', "max_tokens")], [5, 0, null, null, null, null, null, null]);
    assert(list.length <= MAX_CANDIDATES);
    assert.match(chooseRequest("{}", ["a", "b"]).messages[0].content, /\n1\. a\n2\. b$/);
  }
  // the verdict: what the pack says outweighs the chosen shop, and what stays open is a question
  const getName = (s) => s[0].toUpperCase() + s.slice(1);
  const judge = (pack) => { const n = find(pack); return verdict(index, others, pack, n, null); };
  const grill = { shop: "migros", brand: "Grill Mi", name: "Grill Mi", nameDe: "Mariniertes Grillsteak (Schweinsnierstück/Schweinssteak)", words: ["Grill Mi", "mariniert", "Steak"], labels: ["Grill Mi"] };
  for (const inShop of ["coop", "denner"]) {
    const v = judge({ ...grill, inShop });
    assert(!v.sure && v.shop === "migros" && v.hits.every((h) => h.product.s === "migros"), `Grill mi at ${inShop}: a question about Migros articles`);
  }
  assert(!judge(grill).sure && !judge({ ...grill, inShop: "migros" }).shop, "only a brand is no product; no contradiction at Migros");
  const chop = { shop: "migros", brand: "Migros", name: "Koteletts", nameDe: "Schweinskoteletts", words: ["Schwein", "Porc"], labels: ["Migros"] };
  assert.equal(judge(chop).sign, "IP-SUISSE", "with and without the ladybird: ask for the sign");
  const seenIp = judge({ ...chop, name: "Geschnetzeltes Schwein", nameDe: "Schweinsgeschnetzeltes", labels: ["IP-SUISSE"] });
  assert(seenIp.sure && /IP-SUISSE/.test(seenIp.hits[0].product.l), "the sign on the pack decides");
  assert(!judge({ shop: "migros", brand: "M-Budget", name: "M-Budget Bündner Gerstensuppe", nameDe: "Bündner Gerstensuppe", words: [], labels: ["M-Budget"] }).sure, "another brand's soup");
  assert(judge({ shop: "coop", brand: "Naturaplan", name: "Bio Skyr Heidelbeere", nameDe: "Bio-Skyr Heidelbeere", words: ["Bio", "Skyr"] }).sure, "a clear pack gets an answer");
  assert.deepEqual([packShop({ brand: "Anna's Best" }), packShop({ brand: "Milfina" }), packShop({ brand: "Emmi" }), packShop({ labels: ["Qualité Suisse"] })], ["migros", "aldi", null, "lidl"]);
  assert(verdict(index, others, {}, find({ barcode: withCode[0].e[0] }), null).sure, "a known barcode is sure");

  // weighing codes belong to one shop: sure only there, a question without a shop, nothing elsewhere
  const cheese = "2131085003704", byCode = (pack) => { const n = find(pack); return [n.by, verdict(index, others, pack, n, null).sure]; };
  const [own, code] = weighed.find(([p, e]) => p.s === "migros" && p.p != null && weighed.filter(([, x]) => x.slice(0, 7) === e.slice(0, 7)).length === 1);
  const priced = ean(`${code.slice(0, 7)}01234`);
  assert.deepEqual([byCode({ barcode: priced, inShop: "migros" }), byCode({ barcode: priced }), byCode({ barcode: priced, inShop: "coop" })], [["barcode", true], ["barcode", false], [null, false]], own.l);
  assert(!byCode({ barcode: ean(`${cheese.slice(0, 7)}01234`), inShop: "coop" })[1], "one code, two ratings: a question");
  // a sign on the pack that the entry lacks
  assert(!judge({ shop: "denner", brand: "Denner", name: "Kalbsmedaillons", nameDe: "Kalbsmedaillons", words: [], labels: ["IP-SUISSE"] }).sure, "IP-SUISSE on the pack, none in the entry");
  // the question for the sign shows two of the same thing, not a neighbour
  for (const [name, shop] of [["Rindsentrecote", "migros"], ["Pancetta", "lidl"], ["Bratspeck", "migros"], ["Koteletts Schwein", "migros"]]) {
    const v = judge({ shop, brand: getName(shop), name, nameDe: name, words: [], labels: [] });
    if (v.sign && v.hits.length > 1) assert(v.hits.length === 2 && v.hits[0].product.c === v.hits[1].product.c && !/Paraguay|Geflügel Bacon/.test(v.hits.map((h) => h.product.l + h.article).join()), `${name}: ${v.hits.map((h) => h.article)}`);
  }
  // no sign on the pack, only an origin mark: never an import, an organic article or another thing as the answer
  for (const [brand, name, not] of [["Migros", "Rindsentrecôte", /Paraguay/], ["Migros", "Rindsbratwurst", /Bio/], ["Lidl", "Schweizer Eier Freilandhaltung", /Import/], ["Migros", "Hinterschinken", /Bio/], ["Migros", "Bratspeck", /Bio/], ["Migros", "Aus der Region Rindshuft", /Paraguay/], ["Migros", "Delikatess-Fleischkäse", /Kalb/], ["Migros", "Fondue Chinoise Rind und Schwein", /Chinoise Schwein/]]) {
    const v = judge({ shop: brand.toLowerCase(), brand, name, nameDe: name, words: [], labels: ["CH-Gesetzgebung"] });
    assert(!v.sure || !not.test(`${v.hits[0].product.l} ${v.hits[0].article}`), `${name}: ${v.hits[0].product.l} [${v.hits[0].article}]`);
  }
  // the same mince at 36 and, estimated by EU law, at 47: a question
  for (const pack of [{ name: "Aus der Region Rindshackfleisch" }, { name: "Rindshackfleisch", words: ["Aus der Region"] }])
    assert(!judge({ shop: "migros", brand: "Migros", nameDe: "Rindshackfleisch", words: [], labels: ["CH-Gesetzgebung"], ...pack }).sure, "mince with a Swiss mark");
  const plain = judge({ ...chop, labels: ["CH-Gesetzgebung"] });
  assert(plain.sure && !/IP-SUISSE/.test(plain.hits[0].product.l), "the same chop without the ladybird");
  // a weighing code two entries share: the name read on the pack decides
  assert.match(find({ barcode: ean("213108501234"), inShop: "coop", brand: "Qualité & Prix", name: "MSC Crevetten", nameDe: "Crevetten" }).hits[0].product.l, /Crevetten/);
  assert(!find({ barcode: ean("213108501234"), name: "Rindshackfleisch", nameDe: "Rindshackfleisch" }).hits.some((h) => /Emmentaler/.test(h.product.l)));
  // words that are no own brand
  for (const pack of [{ name: "Panetteria Italiana Grissini" }, { brand: "Emmi", name: "Spécialité Suisse Raclette" }, { name: "Halba Praliné Petit Bonheur" }]) assert.equal(packShop(pack), null, pack.name);
  // without the second look that was needed: a question
  const mozz = { inShop: "coop", brand: "Coop", name: "Mozzarella", nameDe: "Mozzarella" };
  assert(!verdict(index, others, mozz, find(mozz), null, { ask: true }).sure);

  // a better one of the same kind in the same shop
  {
    const { betterOption, betterElsewhere, GAIN } = await import(pathToFileURL(join(tmp, "better.mjs")).href);
    const score = (p) => Math.round(100 * (1 - p.p / 54));
    let n = 0;
    for (const p of index) {
      const b = betterOption(index, p, p.n?.[0])?.product;
      if (!b) continue;
      n++;
      const may = (x) => p.m.split(" ").includes(x) || (x === "beef" && p.c === "charcuterie" && p.m.split(" ").includes("pork"));
      assert(b.v && p.c !== "baby" && b.m && p.m && (b.m === "-") === (p.m === "-") && b.m.split(" ").every(may), `${p.l} (${p.m}) -> ${b.l} (${b.m})`);
      assert(b.s === p.s && b.c === p.c && !b.gone && score(b) >= Math.max(score(p), p.q ?? 0) + GAIN && !["estimate", "none", "plant"].includes(b.k), `${p.l} -> ${b.l}`);
    }
    assert(n > 700, `${n} suggestions`);
    const of = (s, l) => index.find((p) => p.s === s && p.l === l && !p.gone);
    const better = (s, l) => betterOption(index, of(s, l))?.name ?? null;
    assert.match(better("migros", "M-Budget Salami"), /Bio.*Salami/);
    assert.match(better("coop", "Philadelphia"), /Bio.*Frischkäse/);
    // a minimum gets one too, unless the STS once gave its label more
    assert.match(better("migros", "Citterio Salami Milano"), /Salami/);
    assert.equal(better("coop", "Naturafarm Kalbsbratwurst"), null, "83 of 100 in 2023");
    assert.equal(better("coop", "Coop Halloumi"), null, "paneer is no halloumi");
    assert.equal(better("migros", "Migros Bio Poulet"), null, "already the best");
    // where a product stands: salami with salami, only rated ones, the group where a kind has too few
    {
      const { standing, standingText, shownStanding, linkTo } = await import(pathToFileURL(join(tmp, "compare.mjs")).href);
      const shown = index.filter((p) => !p.gone), at = (s, l, a) => standing(shown, of(s, l), a);
      const salami = at("migros", "Citterio Salami Milano");
      assert.equal(salami.view, "salami");
      assert(salami.of >= 20 && salami.higher > salami.of / 2 && salami.higher < salami.of && !salami.few, JSON.stringify(salami));
      assert.match(standingText(salami, "Migros", false, 15), /^Salami bei Migros: \d+ von \d+ liegen über diesem Mindestwert$/);
      // no claim that a minimum could prove wrong: of this product, or of one of the others
      const say = (o) => standingText({ name: "X", of: 9, higher: 0, open: 0, values: [], ...o }, "Y", !o.floor, o.v ?? 69);
      assert.equal(say({ higher: 3 }), "X bei Y: 3 von 9 haben einen höheren Wert");
      assert.equal(say({ higher: 3, open: 1 }), "X bei Y: mindestens 3 von 9 haben einen höheren Wert");
      assert.equal(say({ open: 1 }), "X bei Y: beste Wahl, der höchste belegte Wert von 9");
      assert.equal(say({ open: 1, v: 22 }), "X bei Y: keines von 9 hat nachweislich einen höheren Wert");
      assert.equal(say({ floor: true, higher: 1 }), "X bei Y: 1 von 9 liegt über diesem Mindestwert");
      assert.equal(say({ floor: true }), "X bei Y: keines von 9 liegt über diesem Mindestwert");
      assert.equal(say({ floor: true, open: 2 }), "X bei Y: keines von 9 liegt nachweislich über diesem Mindestwert");
      for (const p of shown) {
        const a = standing(shown, p);
        if (a) assert.equal(a.open > 0, shown.some((y) => y.id !== p.id && y.s === p.s && y.k === "floor" && (y.o?.includes(a.view) || (y.c === a.view && (a.view !== "eggs" || !!y.o?.includes("gekochte-eier") === !!p.o?.includes("gekochte-eier")))) && y.p >= p.p), p.l);
      }
      assert.match(standingText({ ...salami, floor: false, open: 0, higher: 0 }, "Migros", true, 69), /beste Wahl, der höchste Wert von/);
      // next to a suggestion: no whole group after «nothing in this shop», no «none has a higher value» below one that has
      assert.equal(shownStanding({ few: "Rind", higher: 4 }, { shop: "Migros" }), null);
      assert.equal(shownStanding({ higher: 0 }, {}), null);
      assert(shownStanding({ higher: 0 }, { shop: "Migros" }) && shownStanding({ higher: 3 }, {}) && shownStanding({ higher: 0 }, null));
      assert.match(standingText({ ...salami, floor: false, open: 0, higher: 0 }, "Migros", true, 22), /keines von \d+ hat einen höheren/);
      assert.equal(linkTo(of("migros", "Citterio Salami Milano")).split("#")[0], "/migros/salami");
      // barn eggs stand among all eggs, not among barn eggs only
      const barn = shown.find((p) => p.s === "coop" && p.o?.includes("bodenhaltung") && !p.o.includes("gekochte-eier") && p.p != null);
      assert.equal(standing(shown, barn).view, "eggs");
      let few = 0;
      for (const p of shown) {
        const x = standing(shown, p);
        if (!x) continue;
        assert(x.of >= 3 && x.higher <= x.of, p.l);
        if (x.few) few++, assert.equal(x.view, p.c, p.l);
        else assert(p.o?.includes(x.view) || x.view === p.c, `${p.l}: ${x.view}`);
        assert(!["fish", "none", "plant"].includes(p.k), p.l);
      }
      assert(few > 300, `${few} fall back to the group`);
    }
    // mixed mince: a better mixed one first, else that of beef from the same shop
    for (const [id, name] of [["li4ca562e7", "Bio Weiderind Hackfleisch"], ["mi8dd3d88b", "Migros Hackfleisch Gemischt"]]) {
      const b = betterOption(index.filter((p) => !p.gone), index.find((p) => p.id === id));
      assert.equal(b?.name, name, id);
    }
    // «Rindsalami Sticks»: who avoids pork is not shown any
    {
      const shown = index.filter((p) => !p.gone), sticks = shown.find((p) => p.id === "mi287d2a1e"), b = betterOption(shown, sticks, "Rindsalami Sticks") ?? betterElsewhere(shown, sticks, "Rindsalami Sticks");
      assert(betterOption(shown, sticks) && !b?.product.m.includes("pork"), b?.name);
    }
    // the sign next to a suggestion: only what the pack is known to carry
    {
      const notes = new Map(JSON.parse(readFileSync("data/shop-catalog.json")).items.map((i) => [i.id, i.note ?? ""])), signs = index.filter((p) => p.lg);
      assert.deepEqual(signs.filter((p) => p.s === "migros").map((p) => p.id).sort(), ["mi28383cc5", "mi4e24dde3"]);
      assert(signs.length > 50 && signs.every((p) => !["floor", "estimate"].includes(p.k) && !/nicht gesehen/.test(p.lg === "Knospe" ? notes.get(p.id) : "")), "sign without proof");
    }
    // old addresses of products that moved to another kind find them
    {
      const items = JSON.parse(readFileSync("data/shop-catalog.json")).items, byId = new Map(items.map((i) => [i.id, i]));
      for (const [id, page] of Object.entries(JSON.parse(readFileSync("data/moved.json")))) assert.equal(page, `/${byId.get(id)?.store}/${byId.get(id)?.category}`, id);
    }
    // what was read one by one: no wrong one comes back, the good ones stay
    {
      const read = JSON.parse(readFileSync("scripts/fixtures/suggestions.json")), shown = index.filter((p) => !p.gone), byId = new Map(shown.map((p) => [p.id, p]));
      const now = (id) => { const p = byId.get(id); return p && (betterOption(shown, p) ?? betterElsewhere(shown, p)); };
      const back = read.wrong.filter(([id, to, name]) => { const b = now(id); return b?.product.id === to && b.name === name; });
      assert.deepEqual(back, [], "wrong suggestions are back");
      const left = read.good.filter(([id, to]) => byId.has(id) && byId.has(to)), kept = left.filter(([id, to]) => now(id)?.product.id === to).length;
      assert(kept >= 0.95 * left.length, `${kept} of ${left.length} good suggestions left`);
    }
    for (const p of index.filter((x) => /laktosefrei/i.test(x.l) && !/ und |,/.test(x.l))) {
      const b = betterOption(index, p);
      if (b) assert.match(b.name + b.product.l, /laktosefrei|lactose|free from|aha/i, `${p.l} -> ${b.name}`);
    }
    // an entry can hold several articles: the scanned one's own name decides
    for (const p of index)
      for (const a of p.n ?? []) {
        const b = betterOption(index, p, a);
        if (!b || p.m === "-") continue;
        const meats = b.product.m.split(" ");
        if (/margherita/i.test(a)) assert.fail(`${a} -> ${b.name}`);
        if (/tonno|\bthon\b/i.test(a)) assert(meats.includes("fish"), `${a} -> ${b.name}`);
        if (/rindfleischsalami/i.test(a)) assert(meats.includes("beef"), `${a} -> ${b.name}`);
        if (/zunge|rindsherz|pouletm[aä]gen/i.test(a)) assert.fail(`${a} -> ${b.name}`);
      }
    // meatless stays meatless, chicken is not swapped for pork
    for (const p of index.filter((x) => /quorn|ohne Fleisch|plant kitchen/i.test(x.l))) assert(!/kalb|schwein|speck|schinken|poulet/i.test(betterOption(index, p)?.name ?? ""), p.l);
  }

  // nothing legible, nothing found
  assert.deepEqual(find({ brand: null, name: null, nameDe: null, words: [] }), { by: null, hits: [] });
  assert.equal(find({ name: "Xyzzy Quux" }).hits.length, 0);

  const t = performance.now();
  for (let i = 0; i < 20; i++) find(cases[i % cases.length][0]);
  const kb = Math.round((gzipSync(raw).length + gzipSync(rawOthers).length) / 1024);
  assert(kb < 600, `index ${kb} KB compressed`);
  console.log(`ok: product search, index ${kb} KB compressed, ${Math.round((performance.now() - t) / 20)} ms per search`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
