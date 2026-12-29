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
  for (const f of ["base", "products", "misses"]) {
    const js = ts.transpileModule(readFileSync(`lib/${f}.ts`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, `${f}.mjs`), js.replace(/from "\.\/(base|products)"/g, 'from "./$1.mjs"').replace('from "./taxonomy.json"', 'from "./taxonomy.json" with { type: "json" }'));
  }
  const { codeKey, parseMiss, parsePhoto, stripJpeg, PHOTO_BYTES } = await import(pathToFileURL(join(tmp, "misses.mjs")).href);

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
  console.log("misses: all tests passed");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
