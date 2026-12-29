// Tests for the store search (lib/search.ts) on the real catalog.
// Run: node scripts/test_search.mjs
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "tierwohl-search-"));
let failed = 0;
const ok = (cond, name) => {
  if (!cond) failed++;
  console.log(`${cond ? "ok  " : "FAIL"} ${name}`);
};
try {
  for (const f of ["base", "search", "compare", "shop"]) {
    let src = readFileSync(join(root, "lib", `${f}.ts`), "utf8")
      .replace('import taxonomy from "./taxonomy.json";', `const taxonomy = ${readFileSync(join(root, "lib/taxonomy.json"), "utf8")};`)
      .replace('import catalogJson from "../data/shop-catalog.json";', `const catalogJson = ${readFileSync(join(root, "data/shop-catalog.json"), "utf8")};`);
    const js = ts.transpileModule(src, { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(dir, `${f}.mjs`), js.replace(/from "\.\/(base|search|compare)"/g, 'from "./$1.mjs"'));
  }
  const load = (f) => import(pathToFileURL(join(dir, `${f}.mjs`)).href);
  const { search, searchIn, distance } = await load("search");
  const shop = await load("shop");
  const index = Object.fromEntries(shop.STORES.map((s) => [s.id, shop.searchIndex(s.id)]));
  const find = (store, q) => search(index[store], q);
  // Swiss and German words that mean the same
  for (const [a, b] of [["pouletbrüstli", "pouletbrust"], ["gehacktes", "hackfleisch"]])
    ok(search(index.coop, a).items.length === search(index.coop, b).items.length && search(index.coop, a).items.length > 0, `${a} finds what ${b} finds`);
  // pieces of a list are no titles
  const { titleOf } = await load("base");
  ok(["vorgeschnitten", "Fleisch aus CH", "Eier aus Freilandhaltung"].every((a) => titleOf(a, "Prix Garantie Cervelas") === "Prix Garantie Cervelas") && titleOf("Coop Cervelas", "Qualité & Prix Cervelas") === "Coop Cervelas", "titles are names");
  const text = (i) => (i ? shop.norm(`${i.label} ${i.t}`) : ""); // everything the search reads of an entry
  const label = (r, rx) => r.items.some((i) => rx.test(i.label) || rx.test(i.t));
  const sort = (r, id) => r.sorts.some((s) => s.sort.id === id);
  const cat = (r, id) => r.cats.some((c) => c.id === id);

  ok(shop.catalog.pointsMax === shop.POINTS_MAX, "POINTS_MAX is the catalog's pointsMax");
  ok(JSON.stringify(shop.catalog.gradeThresholds) === JSON.stringify(shop.GRADE_THRESHOLDS), "GRADE_THRESHOLDS are the catalog's");
  ok(new Set([...shop.CATEGORIES.map((c) => c.id), ...shop.CATEGORIES.flatMap((c) => (c.sorts ?? []).map((s) => s.id))]).size ===
     shop.CATEGORIES.reduce((n, c) => n + 1 + (c.sorts?.length ?? 0), 0), "category and sort ids are unique");
  ok(shop.catalog.items.every((i) => (i.sorts ?? []).every((s) => shop.getView(s)?.sort)), "every sort of an item exists in the taxonomy");

  // the start page: one index over all shops, the chosen shop filters it
  const everywhere = { cats: {}, sorts: {}, items: shop.STORES.flatMap((s) => index[s.id].items.map((i) => ({ ...i, s: s.id }))) };
  const free = searchIn(everywhere, null, "cervelas"), atCoop = searchIn(everywhere, "coop", "cervelas");
  ok(new Set(free.here.items.map((i) => i.s)).size > 3 && !free.elsewhere, "no shop chosen: all shops");
  ok(atCoop.here.items.length > 0 && atCoop.here.items.every((i) => i.s === "coop") && !atCoop.elsewhere, "a chosen shop: only that shop");
  const other = searchIn(everywhere, "coop", "Milbona");
  ok(!other.here.items.length && other.elsewhere?.items.some((i) => i.s === "lidl"), "nothing at Coop: what others have is offered, no similar spelling instead");
  ok(!searchIn(everywhere, "coop", "xyzzyq").elsewhere, "nothing anywhere: nothing offered");
  for (const [shopId, q, right] of [["denner", "jogurt", /joghurt/i], ["migros", "poulett", /poulet/i], ["migros", "lachss", /lachs/i]]) {
    const r = searchIn(everywhere, shopId, q);
    ok(r.here.corrected && r.here.items.length > 5 && right.test(r.here.items[0].label + r.here.items[0].t), `${q} at ${shopId}: similar spelling in that shop, too`);
  }
  for (const [shopId, q] of [["lidl", "patete"], ["aldi", "brcokli"], ["coop", "Milbona"], ["denner", "jogurt"]]) {
    const r = searchIn(everywhere, shopId, q);
    ok(!r.elsewhere || r.elsewhere.items.every((i) => i.s !== shopId), `${q}: «in anderen Läden» never counts ${shopId}`);
  }
  const typo = searchIn(everywhere, "coop", "cervleas");
  ok(typo.here.corrected && typo.here.items.every((i) => i.s === "coop") && !typo.elsewhere, "a typo stays in the chosen shop");

  // the searches reported as missing on 2026-12-17
  ok(sort(find("coop", "Brie"), "brie"), "Coop: Brie has its own ranking");
  ok(label(find("coop", "Prix Garantie Brie"), /brie/i), "Coop: Prix Garantie Brie is found");
  ok(text(find("coop", "Prix Garantie Brie").items[0]).includes("brie"), "Coop: Prix Garantie Brie comes first");
  ok(sort(find("coop", "Gorgonzola"), "gorgonzola"), "Coop: Gorgonzola");
  for (const s of ["migros", "coop"]) {
    ok(label(find(s, "Citterio"), /citterio/i), `${s}: Citterio`);
    ok(find(s, "Citerio").corrected === "citterio" && label(find(s, "Citerio"), /citterio/i), `${s}: «Citerio» finds Citterio`);
    for (const [q, id] of [["ramen", "ramen"], ["Ramyun", "ramen"], ["Sushi", "sushi"], ["Onigiri", "onigiri"], ["Pizza", "pizza"], ["Tortellini", "tortellini"]])
      ok(sort(find(s, q), id), `${s}: ${q} has its own ranking`);
  }

  // reported on 2026-12-22: sorts and protein lines hidden inside collective tiles
  const page = (store, id) => shop.itemsOf(store, shop.getView(id));
  for (const s of ["migros", "coop", "lidl"]) {
    ok(cat(find(s, "High Protein"), "protein") && cat(find(s, ""), "protein"), `${s}: High Protein is a group of its own`);
    const all = page(s, "protein");
    ok(new Set(all.map((i) => i.category)).size > 1 && new Set(all.map((i) => i.id)).size === all.length, `${s}: the protein group collects items of other groups, each once`);
    ok(index[s].cats.protein === all.length, `${s}: the search counts what the protein page shows`);
    for (const id of ["protein-drink", "protein-joghurt", "protein-dessert"]) ok(page(s, id).length > 0, `${s}: ${id} has entries`);
  }
  for (const s of ["migros", "coop", "lidl"]) ok(sort(find(s, "Bifidus"), "bifidus"), `${s}: Bifidus has its own ranking`);
  for (const s of ["migros", "coop"]) {
    // Coop's listing of 2026-12-22 has Demeter quark, but no Demeter yogurt
    const q = s === "coop" ? "Demeter Quark" : "Demeter Joghurt";
    ok(label(find(s, q), /demeter/i), `${s}: ${q}`);
    ok(page(s, "bifidus").some((i) => /\bbio\b/i.test(i.label)), `${s}: organic bifidus`);
  }
  ok(shop.relatedSorts("coop", "milk_drinks").some((x) => x.view.id === "protein-drink"), "milk drinks link to the protein drinks");

  // behaviour
  ok(cat(find("coop", "käse"), "cheese") && cat(find("coop", "Kaese"), "cheese"), "Käse and Kaese find the group");
  ok(find("coop", "").cats.length > 20 && find("coop", "").items.length === 0, "empty search shows the groups only");
  for (const q of ["vegan", "Seitan", "Kellogg", "Hafermilch"])
    for (const st of shop.STORES) {
      const r = find(st.id, q);
      const near = (r.corrected ?? "").split(" ").every((w) => !w || distance(shop.norm(q), w.slice(0, q.length), 2) <= 2);
      ok(near, `${st.id}: «${q}» is not corrected to an unrelated word (${r.corrected ?? "no correction"}, ${r.items.length} products)`);
    }
  // short words: one edit away from the start of a longer word is another word, not a typo
  for (const [st, q, wrong] of [["denner", "brie", "brioche"], ["aldi", "babybrei", "babybel"], ["coop", "tofu", "toffee"], ["denner", "feta", "fettarm"],
    ["migros", "kägi", "kaninchen"], ["coop", "sugo", "sugus"], ["denner", "coop", "coppa"]])
    ok(!(find(st, q).corrected ?? "").includes(wrong), `${st}: «${q}» is not corrected to «${wrong}»`);
  ok(find("coop", "xqzwv").items.length === 0 && !find("coop", "xqzwv").corrected, "nonsense finds nothing and is not corrected");
  ok(find("coop", "Mozarella").corrected === undefined ? sort(find("coop", "Mozarella"), "mozzarella") : /mozzarella/.test(find("coop", "Mozarella").corrected), "Mozarella finds Mozzarella");
  ok(!find("coop", "Reh").items.some((i) => !/\breh/.test(text(i))), "a short word only matches word starts");
  ok(distance("citerio", "citterio", 1) === 1 && distance("ramne", "ramen", 1) === 1 && distance("brie", "butter", 1) > 1, "edit distance with swapped letters");

  // estimates never win
  for (const s of shop.STORES)
    for (const id of [...shop.CATEGORIES.map((c) => c.id), ...shop.CATEGORIES.flatMap((c) => shop.sortsWithItems(s.id, c.id).map((x) => x.view.id))]) {
      const r = shop.ranking(shop.itemsOf(s.id, shop.getView(id)));
      const shown = [...r.best, ...r.rest, ...r.farmed, ...r.plant, ...r.estimated, ...r.wild, ...r.unrated].map((i) => i.id);
      if (r.best.some((i) => i.kind === "estimate") || r.estimated.some((i) => i.grade)) ok(false, `${s.id}/${id}: estimates are kept apart`);
      if (shown.length !== r.ranked.length || new Set(shown).size !== shown.length) ok(false, `${s.id}/${id}: every item is shown once`);
      if (r.best.some((i) => i.fish) || r.farmed.some((i) => i.points != null || i.grade || !/^[-+?]{2}$/.test(i.fish.code) || !i.fish.stunning.length || !i.fish.density.length)) ok(false, `${s.id}/${id}: farmed fish has signs with a reason each, no value, and is never the best choice`);
      if (r.farmed.some((i, n) => n && i.fish.code === "++" && r.farmed[n - 1].fish.code !== "++")) ok(false, `${s.id}/${id}: farmed fish with both rules prescribed comes first`);
      if (r.wild.some((i) => i.points != null || i.aliScore != null || i.grade)) ok(false, `${s.id}/${id}: wild fish has no score on our scales`);
    }
  ok(true, "estimates and wild fish are kept apart, every item is shown once on every ranking");
  const size = Object.values(index).map((i) => Math.round(JSON.stringify(i).length / 1024));
  ok(Math.max(...size) < 280, `search index per store stays small (${size.join(", ")} KB)`);
  // links from the shops' own listings
  const all = JSON.parse(readFileSync(join(root, "data/shop-catalog.json"), "utf8")).items;
  const linked = all.filter((i) => i.links?.length);
  ok(!linked.some((i) => i.links.some((l) => l.url.includes("/mo/"))), "no partner offer of migros.ch counts as assortment");
  ok(!linked.some((i) => /Verfügbarkeit (unklar|nicht bestätigt)/.test(i.note ?? "")), "no listed entry says its availability is unclear");
  // regional Migros articles come from Migipedia: the entry says that not every branch sells them, the article that it is regional
  const regional = linked.filter((i) => i.links.some((l) => l.url.includes("//migipedia.migros.ch/")));
  ok(regional.length > 80 && regional.every((i) => /nur in einem Teil der Migros-Filialen/.test(i.note)), "regional articles are named as such");
  for (const st of ["coop", "migros"]) {
    const urls = linked.filter((i) => i.store === st).flatMap((i) => i.links.map((l) => l.url));
    ok(new Set(urls).size === urls.length, `${st}: an article belongs to one entry (${urls.filter((u, n) => urls.indexOf(u) !== n).join(" ")})`);
  }
  ok(["M-Budget Milch", "Anna's Best MSC Kliesche Müllerinnenart"].every((l) => all.some((i) => i.store === "migros" && i.label === l)), "display names also apply to entries from research lines");
  // the photo scanner knows the milk and egg lines of the shops
  const scan = JSON.parse(readFileSync(join(root, "data/sources/sts-label-kompass.json"), "utf8")).entries.map((e) => e.label);
  for (const l of ["Migros Bio Milch", "Denner Milch"]) ok(scan.includes(l), `the scanner knows «${l}»`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
