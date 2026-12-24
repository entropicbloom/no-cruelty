// Hit rate of the photo scanner's product search on a set of photos read before.
//   node scripts/scan_eval.mjs <dir>      dir: truth.json [{n, src, shop, ids}], read-*.json {n: what the model read}
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const [dir, half] = process.argv.slice(2);
const tmp = mkdtempSync(join(tmpdir(), "tierwohl-scan-"));
try {
  writeFileSync(join(tmp, "taxonomy.json"), readFileSync("lib/taxonomy.json"));
  for (const f of ["base", "products"]) {
    const js = ts.transpileModule(readFileSync(`lib/${f}.ts`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, `${f}.mjs`), js.replace('from "./base"', 'from "./base.mjs"').replace('from "./taxonomy.json"', 'from "./taxonomy.json" with { type: "json" }'));
  }
  const { findProducts } = await import(pathToFileURL(join(tmp, "products.mjs")).href);
  const index = JSON.parse(readFileSync("data/scan-products.json", "utf8"));
  const others = JSON.parse(readFileSync("research/other-articles.json", "utf8")).articles;
  const truth = JSON.parse(readFileSync(join(dir, "truth.json"), "utf8"));
  const read = Object.assign({}, ...readdirSync(dir).filter((f) => /^read-.*\.json$/.test(f)).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8"))));
  const by = Object.fromEntries(index.map((p) => [p.id, p]));
  const rows = {};
  for (const t of truth) {
    if (!read[t.n] || (half && Number(t.n) % 2 !== Number(half))) continue;
    const r = findProducts(index, others, { ...read[t.n], inShop: process.env.SHOP ? t.shop : undefined });
    const key = `${t.src} ${t.shop}${t.ids.length ? "" : " (ohne Eintrag)"}`;
    const c = (rows[key] ??= { n: 0, first: 0, shown: 0, sameRating: 0, wrong: 0, other: 0, none: 0 });
    c.n++;
    const pos = r.hits.findIndex((h) => t.ids.includes(h.product.id));
    const same = (h) => t.ids.some((i) => (by[i].p ?? null) === (h.product.p ?? null) && (by[i].f ?? null) === (h.product.f ?? null) && by[i].k === h.product.k);
    const what = r.other ? (t.ids.length ? "other" : "none") : !r.hits.length ? (r.other && t.ids.length ? "other" : "none") : pos === 0 ? "first" : t.ids.length && same(r.hits[0]) ? "sameRating" : pos > 0 ? "shown" : "wrong";
    c[what]++;
    if (process.env.V && what !== "first" && (what !== "none" || t.ids.length))
      console.log(t.n, what, key, "|", [read[t.n].shop, read[t.n].brand, read[t.n].name, read[t.n].nameDe, (read[t.n].words ?? []).join(",")].join(" / "), "| soll", t.ids.map((i) => `${by[i].s}:${by[i].l}`).join(" + ") || t.name, "| ist", r.hits.slice(0, 3).map((h) => `${h.score.toFixed(2)} ${h.product.s}:${h.product.l} [${h.article}]`).join(" ; "), r.other ? `ANDERER ${r.other.score.toFixed(2)} ${r.other.store}: ${r.other.article}` : "");
  }
  console.table(rows);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
