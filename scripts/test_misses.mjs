// What is reported and what the server accepts: node scripts/test_misses.mjs
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const tmp = mkdtempSync(join(tmpdir(), "tierwohl-misses-"));
try {
  writeFileSync(join(tmp, "taxonomy.json"), readFileSync("lib/taxonomy.json"));
  for (const f of ["base", "products", "misses", "misses-db"]) {
    const js = ts.transpileModule(readFileSync(`lib/${f}.ts`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, `${f}.mjs`), js.replace(/from "\.\/(base|products|misses)"/g, 'from "./$1.mjs"').replace('from "./taxonomy.json"', 'from "./taxonomy.json" with { type: "json" }'));
  }
  const { codeKey, linkableCode, parseLink, parseMiss, parsePhoto, stripJpeg, PHOTO_BYTES } = await import(pathToFileURL(join(tmp, "misses.mjs")).href);

  // one product, many codes: weighed goods carry the price
  assert.deepEqual(codeKey("2170873010951"), { key: "2170873", code: "2170873010951" });
  assert.equal(codeKey("4006381333931").key, "4006381333931");
  assert.equal(codeKey("0000096385074").key, "96385074", "leading zeros");
  assert.equal(codeKey("2000000000008").key, "2000000000008", "the filler names no article");
  assert.equal(codeKey("4006381333932"), null, "check digit");

  assert.deepEqual(parseMiss({ type: "code", code: "4006381333931", shop: "coop", answered: true, ip: "1.2.3.4" }), { type: "code", code: "4006381333931", shop: "coop", answered: true }, "nothing else is taken");
  assert.equal(parseMiss({ type: "code", code: "4006381333931", shop: "x" }).shop, "");
  assert.deepEqual(parseMiss({ type: "name", name: " Dinkel\n Waffeln ", brand: 7, shop: "" }), { type: "name", brand: "", name: "Dinkel Waffeln", shop: "" });
  assert.equal(parseMiss({ type: "name", name: "a".repeat(500), brand: "", shop: "" }).name.length, 90);
  for (const bad of [null, "x", {}, { type: "code", code: "123" }, { type: "code", code: 4006381333931 }, { type: "name", name: "a" }]) assert.equal(parseMiss(bad), null);

  // a JPEG with EXIF, a comment and something appended: only the picture stays
  const seg = (marker, data) => [0xff, marker, 0, data.length + 2, ...data];
  const jpeg = Uint8Array.from([0xff, 0xd8, ...seg(0xe0, [1, 2]), ...seg(0xe1, [...Buffer.from("Exif GPS")]), ...seg(0xfe, [...Buffer.from("by me")]), ...seg(0xdb, [3]), ...seg(0xda, [4]), 9, 9, 0xff, 0x00, 7, 0xff, 0xd9, ...Buffer.from("trailer"), 0xff, 0xd9]);
  const clean = stripJpeg(jpeg);
  assert.deepEqual([...clean], [0xff, 0xd8, ...seg(0xe0, [1, 2]), ...seg(0xdb, [3]), ...seg(0xda, [4]), 9, 9, 0xff, 0x00, 7, 0xff, 0xd9]);
  assert.equal(stripJpeg(Uint8Array.from([0x89, 0x50, 0x4e, 0x47])), null, "no JPEG");

  const url = (b) => "data:image/jpeg;base64," + Buffer.from(b).toString("base64");
  const photo = parsePhoto({ image: url(jpeg), shop: "coop", code: "2170873010951", brand: "Coop", name: "Poulet" });
  assert.deepEqual([photo.shop, photo.code, photo.brand, photo.name], ["coop", "2170873010951", "Coop", "Poulet"]);
  assert.deepEqual([...photo.image], [...clean]);
  for (const bad of [{}, { image: "data:image/png;base64,AAAA" }, { image: "data:image/jpeg;base64,!!" }, { image: url(Buffer.alloc(PHOTO_BYTES + 100)) }]) assert.equal(parsePhoto(bad), null);
  // «Strichcode ergänzen»: only codes that name one article
  assert.equal(linkableCode("4012345678901"), "4012345678901");
  assert.equal(linkableCode("20002268"), "20002268", "a shop's own 8-digit code names one article");
  assert.equal(linkableCode("0000020002268"), "20002268");
  assert.equal(linkableCode("036000291452"), "36000291452", "UPC-A, sent on as read");
  for (const code of ["2170873010951", "2000000000008", "0212345678909", "0412345678903", "4012345678902", "123"]) assert.equal(linkableCode(code), null, code);

  const ids = JSON.parse(readFileSync("data/product-ids.json", "utf8"));
  assert.deepEqual(ids, JSON.parse(readFileSync("data/scan-products.json", "utf8")).map((p) => p.id), "the ids the server accepts are those of the index");
  const known = (id) => id === ids[0];
  const link = { code: "4012345678901", product: ids[0], shop: "coop" };
  assert.deepEqual(parseLink({ ...link, image: "x", ip: "1.2.3.4" }, known), link, "nothing else is taken");
  assert.equal(parseLink({ ...link, shop: "x" }, known).shop, "");
  for (const bad of [null, "x", {}, { ...link, code: "4012345678902" }, { ...link, code: "2170873010951" }, { ...link, code: 4012345678901 }, { ...link, product: "nothing" }, { ...link, product: [ids[0]] }]) assert.equal(parseLink(bad, known), null);

  // the table, on the SQLite of Node behind the calls of D1
  const { saveLink, PER_DAY, MAX_ROWS } = await import(pathToFileURL(join(tmp, "misses-db.mjs")).href);
  const { DatabaseSync } = await import("node:sqlite");
  const sqlite = new DatabaseSync(":memory:");
  const statement = (sql, values = []) => ({ bind: (...v) => statement(sql, v), run: async () => sqlite.prepare(sql).run(...numbered(sql, values)), first: async () => sqlite.prepare(sql).get(...numbered(sql, values)) ?? null });
  const numbered = (sql, values) => (values.length ? [Object.fromEntries(values.map((v, i) => [`?${i + 1}`, v]).filter(([k]) => sql.includes(k)))] : []);
  const db = { prepare: (sql) => statement(sql), batch: async (all) => { for (const s of all) await s.run(); } };
  const rows = () => sqlite.prepare("SELECT code, product, shop, first, last, n FROM links ORDER BY n DESC, last DESC").all().map((r) => ({ ...r }));
  assert.equal(await saveLink(db, link, "2027-01-02"), true, "the tables make themselves");
  assert.equal(await saveLink(db, link, "2027-01-03"), true);
  assert.deepEqual(rows(), [{ ...link, first: "2027-01-02", last: "2027-01-03", n: 2 }]);
  sqlite.prepare("UPDATE link_days SET n = ?").run(PER_DAY);
  assert.equal(await saveLink(db, link, "2027-01-03"), false, "the day is full");
  assert.equal(await saveLink(db, link, "2027-01-04"), true);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM link_days").get().n, 1);
  const insert = sqlite.prepare("INSERT INTO links VALUES (?, 'p', '', '2026-01-01', '2026-01-01', 1)");
  for (let i = 0; i < MAX_ROWS; i++) insert.run(String(i));
  await saveLink(db, { ...link, code: "20002268" }, "2027-01-04");
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM links").get().n, MAX_ROWS);
  assert.ok(rows().some((r) => r.code === "20002268"), "the newest stays");
  console.log("misses: all tests passed");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
