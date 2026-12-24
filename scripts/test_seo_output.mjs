// Checks of the built pages and agent text, run after `npm run build`: node scripts/test_seo_output.mjs
//
// - every JSON-LD block parses, list positions run 1..n
// - no doubled words like «Herkunft Herkunft unklar» in the structured data
// - the heading of the best products fits their value
// - every assortment date of the catalog is named on /quellen and in quellen.md and llms.txt

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = join(import.meta.dirname, "..");
const app = join(root, ".next/server/app");
const catalog = JSON.parse(readFileSync(join(root, "data/shop-catalog.json"), "utf8"));
const fmt = (d) => new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });

// one address everywhere, the old one only in the redirect
for (const f of ["sitemap.xml.body", "robots.txt.body"]) {
  const text = readFileSync(join(app, f), "utf8");
  assert.ok(text.includes("https://tierwohlcheck.ch/") && !text.includes("flaessig"), `${f}: address`);
}
assert.ok(!readFileSync(join(root, "public/llms.txt"), "utf8").includes("tierwohl.flaessig"), "llms.txt: address");

const pages = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(join(dir, e.name));
    else if (e.name.endsWith(".html")) pages.push(join(dir, e.name));
  }
};
walk(app);
assert.ok(pages.length > 100, `only ${pages.length} pages built`);

let failures = 0;
const check = (name, fn) => {
  try {
    fn();
  } catch (e) {
    failures++;
    console.error(`FAIL ${name}: ${String(e.message).split("\n")[0]}`);
  }
};

// «Beste Wahl» reads as advice: not above a value in the lowest band (28 of 100 is the Swiss law for milk)
let bestPages = 0;
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  const rel = p.slice(app.length + 1);
  const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const m = html.match(/(Beste Wahl|Höchster belegter Wert)(?:, gleich gut)?<\/h2>(.{0,4000})/s);
  if (!m) continue;
  bestPages++;
  const score = text(m[2]).match(/(\d+) von 100/);
  const low = score && Number(score[1]) <= 28;
  const title = low ? "Höchster belegter Wert" : "Beste Wahl";
  check(`${rel} heading`, () => assert.equal(m[1], title));
  check(`${rel} description`, () => assert.ok(html.match(/<meta name="description" content="([^"]*)"/)[1].includes(`${title}: `)));
}
check("pages with a best choice", () => assert.ok(bestPages > 100, `only ${bestPages}`));

// The rankings over all shops: page and text give the same answer, and it is the best value of the group
const all = readdirSync(join(app, "rangliste")).filter((f) => f.endsWith(".html"));
check("rankings over all shops", () => assert.ok(all.length > 25, `only ${all.length}`));
for (const f of all) {
  const slug = f.replace(".html", "");
  const html = readFileSync(join(app, "rangliste", f), "utf8").replace(/<!-- -->/g, "").replaceAll("&amp;", "&").replaceAll("&#x27;", "'");
  const md = readFileSync(join(root, "public/rangliste", `${slug}.md`), "utf8");
  const sentence = md.split("\n")[2];
  check(`rangliste/${slug} same sentence`, () => assert.ok(html.includes(`"description":${JSON.stringify(sentence)}`), sentence));
  // fish has no value: signs in the table, those with both first and counted in the sentence, no number anywhere
  const signed = slug === "fisch-und-meeresfruechte";
  if (signed) {
    check(`rangliste/${slug} signs`, () => {
      const table = md.split("## Zuchtfisch: was für die Zucht vorgeschrieben ist\n")[1];
      const both = [...table.matchAll(/^\| [^|]+ \| [^|]+ \| (ja|nein|wissen wir nicht) \| (ja|nein|wissen wir nicht) \|/gm)].map((m) => m[1] === "ja" && m[2] === "ja");
      const n = both.filter(Boolean).length;
      assert.ok(both.length >= 3 && n > 3 && both.slice(0, n).every(Boolean), `${n} of ${both.length}`);
      assert.ok(sentence.includes("Einen Tierwohl-Wert gibt es nicht.") && sentence.endsWith(` und ${n - 3} weiteren.`), sentence);
      assert.ok(!/\d von 100\b/.test(sentence + table) && !md.includes("## Das Beste"), "a value for fish");
      const list = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "ItemList");
      assert.equal(list.itemListOrder, "https://schema.org/ItemListUnordered");
      assert.ok(!/\d von 100\b/.test(JSON.stringify(list)), "a value for fish in the structured data");
    });
  }
  if (!signed) check(`rangliste/${slug} best value`, () => {
    const values = [...md.split("## Rangliste\n")[1].matchAll(/^\| \d+ \| [^|]+ \| [^|]+ \| (?:mindestens )?([\d.]+) von/gm)].map((m) => Number(m[1]));
    assert.ok(values.length >= 3 && values.every((v) => v <= values[0]), values.slice(0, 5).join());
    assert.match(sentence, new RegExp(`(?:mindestens )?${values[0]} von`));
  });
  // one scale per page, and every shop with an entry is named in the answer
  if (!signed) check(`rangliste/${slug} one scale`, () => {
    const scales = new Set([...md.split("## Das Beste")[1].split("So vergleichst du")[0].matchAll(/\| (?:mindestens )?[\d.]+ von (10|100) \|/g)].map((m) => m[1]));
    assert.equal(scales.size, 1);
  });
  const title = html.match(/<title>([^<]*)/)[1], description = html.match(/<meta name="description" content="([^"]*)"/)[1];
  check(`rangliste/${slug} length`, () => assert.ok(title.length <= 75 && description.length <= 200, `${title.length} ${description.length}`));
}

const LD = /<script type="application\/ld\+json">(.*?)<\/script>/gs;
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  for (const [, raw] of html.matchAll(LD)) {
    const rel = p.slice(app.length + 1);
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      check(`${rel} JSON-LD parses`, () => assert.fail(e.message));
      continue;
    }
    check(`${rel} no doubled word`, () => {
      const m = JSON.stringify(data).match(/(?<!\p{L})(\p{L}+) \1(?!\p{L})/u);
      assert.ok(!m, m && `«${m[0]}»`);
    });
    check(`${rel} no empty text`, () => assert.ok(!/"description":""/.test(JSON.stringify(data))));
    if (data["@type"] === "ItemList") {
      check(`${rel} positions 1..n`, () => {
        assert.deepEqual(
          data.itemListElement.map((x) => x.position),
          data.itemListElement.map((_, i) => i + 1),
        );
        assert.equal(data.numberOfItems, data.itemListElement.length);
      });
    }
  }
}

const dates = [catalog.generated, ...Object.values(catalog.categoryStand ?? {}), ...Object.values(catalog.listings ?? {})].map(fmt);
const quellenText = readFileSync(join(app, "quellen.html"), "utf8").replace(/<!-- -->/g, "");
for (const [name, text] of [
  ["/quellen", quellenText],
  ["quellen.md", readFileSync(join(root, "public/quellen.md"), "utf8")],
  ["llms.txt", readFileSync(join(root, "public/llms.txt"), "utf8")],
]) {
  for (const d of new Set(dates)) check(`${name} names the assortment date ${d}`, () => assert.ok(text.includes(d), "missing"));
}

if (failures) {
  console.error(`${failures} failed`);
  process.exit(1);
}
console.log(`ok: ${pages.length} pages, dates ${[...new Set(dates)].join(", ")}`);
