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
  for (const f of ["base", "search", "shop"]) {
    let src = readFileSync(join(root, "lib", `${f}.ts`), "utf8")
      .replace('import taxonomy from "./taxonomy.json";', `const taxonomy = ${readFileSync(join(root, "lib/taxonomy.json"), "utf8")};`)
      .replace('import catalogJson from "../data/shop-catalog.json";', `const catalogJson = ${readFileSync(join(root, "data/shop-catalog.json"), "utf8")};`);
    const js = ts.transpileModule(src, { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(dir, `${f}.mjs`), js.replace(/from "\.\/(base|search)"/g, 'from "./$1.mjs"'));
  }
  const load = (f) => import(pathToFileURL(join(dir, `${f}.mjs`)).href);
  const { search, distance } = await load("search");
  const shop = await load("shop");
  const index = Object.fromEntries(shop.STORES.map((s) => [s.id, shop.searchIndex(s.id)]));
  const find = (store, q) => search(index[store], q);
  const label = (r, rx) => r.items.some((i) => rx.test(i.label) || rx.test(i.t));
  const sort = (r, id) => r.sorts.some((s) => s.sort.id === id);
  const cat = (r, id) => r.cats.some((c) => c.id === id);

  ok(shop.catalog.pointsMax === shop.POINTS_MAX, "POINTS_MAX is the catalog's pointsMax");
  ok(JSON.stringify(shop.catalog.gradeThresholds) === JSON.stringify(shop.GRADE_THRESHOLDS), "GRADE_THRESHOLDS are the catalog's");
  ok(new Set([...shop.CATEGORIES.map((c) => c.id), ...shop.CATEGORIES.flatMap((c) => (c.sorts ?? []).map((s) => s.id))]).size ===
     shop.CATEGORIES.reduce((n, c) => n + 1 + (c.sorts?.length ?? 0), 0), "category and sort ids are unique");
  ok(shop.catalog.items.every((i) => (i.sorts ?? []).every((s) => shop.getView(s)?.sort)), "every sort of an item exists in the taxonomy");

  // the searches reported as missing on 2026-12-17
  ok(sort(find("coop", "Brie"), "brie"), "Coop: Brie has its own ranking");
  ok(label(find("coop", "Prix Garantie Brie"), /brie/i), "Coop: Prix Garantie Brie is found");
  ok(find("coop", "Prix Garantie Brie").items[0]?.t.includes("brie"), "Coop: Prix Garantie Brie comes first");
  ok(sort(find("coop", "Gorgonzola"), "gorgonzola"), "Coop: Gorgonzola");
  for (const s of ["migros", "coop"]) {
    ok(label(find(s, "Citterio"), /citterio/i), `${s}: Citterio`);
    ok(find(s, "Citerio").corrected === "citterio" && label(find(s, "Citerio"), /citterio/i), `${s}: «Citerio» finds Citterio`);
    for (const [q, id] of [["ramen", "ramen"], ["Ramyun", "ramen"], ["Sushi", "sushi"], ["Onigiri", "onigiri"], ["Pizza", "pizza"], ["Tortellini", "tortellini"]])
      ok(sort(find(s, q), id), `${s}: ${q} has its own ranking`);
  }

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
  ok(!find("coop", "Reh").items.some((i) => /\breh/.test(i.t) === false), "a short word only matches word starts");
  ok(distance("citerio", "citterio", 1) === 1 && distance("ramne", "ramen", 1) === 1 && distance("brie", "butter", 1) > 1, "edit distance with swapped letters");

  // estimates never win
  for (const s of shop.STORES)
    for (const id of [...shop.CATEGORIES.map((c) => c.id), ...shop.CATEGORIES.flatMap((c) => shop.sortsWithItems(s.id, c.id).map((x) => x.view.id))]) {
      const r = shop.ranking(shop.itemsOf(s.id, shop.getView(id)));
      const shown = [...r.best, ...r.rest, ...(r.main === r.sts ? r.ali : []), ...r.plant, ...r.estimated, ...r.wild, ...r.unrated].map((i) => i.id);
      if (r.best.some((i) => i.kind === "estimate") || r.estimated.some((i) => i.grade)) ok(false, `${s.id}/${id}: estimates are kept apart`);
      if (shown.length !== r.ranked.length || new Set(shown).size !== shown.length) ok(false, `${s.id}/${id}: every item is shown once`);
      if (r.wild.some((i) => i.points != null || i.aliScore != null || i.grade)) ok(false, `${s.id}/${id}: wild fish has no score on our scales`);
    }
  ok(true, "estimates and wild fish are kept apart, every item is shown once on every ranking");
  const size = Object.values(index).map((i) => Math.round(JSON.stringify(i).length / 1024));
  ok(Math.max(...size) < 250, `search index per store stays small (${size.join(", ")} KB)`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
