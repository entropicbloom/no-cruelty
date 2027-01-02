// The barcode readers' time limits (lib/barcode.ts), with a stand-in for zxing. node scripts/test_barcode.mjs
import assert from "node:assert";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const tmp = mkdtempSync(join(tmpdir(), "tierwohl-barcode-"));
try {
  const src = readFileSync("lib/barcode.ts", "utf8")
    .replace('import { validBarcode } from "./products";', "const validBarcode = (c: string) => c.length === 13;")
    .replace('zxing = import("zxing-wasm/reader")', "zxing = (globalThis as any).zxing()");
  writeFileSync(join(tmp, "barcode.mjs"), ts.transpileModule(src, { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText.replaceAll("import.meta.url", '"file:///x/y"'));
  const later = (ms, v) => new Promise((done) => setTimeout(() => done(v), ms));
  const found = [{ isValid: true, text: "7610807125832" }];
  // the reader takes 2 s to load
  globalThis.zxing = () => later(2000, { prepareZXingModule: async () => {}, purgeZXingModule() {}, readBarcodes: async () => found });
  // the phone's own reader never answers
  globalThis.BarcodeDetector = class { detect() { return new Promise(() => {}); } };
  const { articleNumber, readBarcode, readBarcodes } = await import(pathToFileURL(join(tmp, "barcode.mjs")).href);
  const start = Date.now();
  // the camera asks, and the photo while the reader still loads: both get the code
  // the camera itself does not wait: it has to go on asking the phone's own reader
  let asked;
  const [camera, photo, again] = await Promise.all([readBarcodes({}), later(1700).then(() => readBarcode({})), later(1700).then(() => ((asked = Date.now()), readBarcodes({}).then((c) => [c, Date.now() - asked])))]);
  assert.deepEqual(again[0], []);
  assert(again[1] < 200, String(again[1]));
  assert.deepEqual(camera, ["7610807125832"]);
  assert.equal(photo, "7610807125832");
  assert(Date.now() - start < 6000);
  // square codes: zxing writes brackets, a phone's own reader the bare text, some with a mark in front
  for (const text of ["(01)07627534906054(10)1019728712(17)270101", "\x1d010762753490605417270101", "]d20107627534906054101019728712", "0107627534906054"]) assert.equal(articleNumber("DataMatrix", text), "7627534906054");
  assert.equal(articleNumber("data_matrix", "0100000040123455"), "40123455"); // 8 digits
  for (const text of ["7627534906054", "https://example.ch/01/07627534906054", "(10)0107627534906054", ""]) assert.equal(articleNumber("data_matrix", text), "");
  assert.equal(articleNumber("ean_13", "7610807125832"), "7610807125832");
  // a photo with no code is tried turned, and a code counts only when two angles read it
  const turned = [], ean = (text) => [{ isValid: true, text }];
  const answers = { 0: [], 5: ean("7610900081196"), 10: ean("7610900081196") };
  globalThis.BarcodeDetector = undefined;
  const fresh = await import(pathToFileURL(join(tmp, "barcode.mjs")).href + "?tilt");
  globalThis.zxing = async () => ({ prepareZXingModule: async () => {}, purgeZXingModule() {}, readBarcodes: async (degrees) => answers[degrees] });
  assert.equal(await fresh.readBarcode(0, async (d) => (turned.push(d), d)), "7610900081196");
  assert.deepEqual(turned, [5, 10]);
  // one angle alone, or two that read different numbers, are no code
  for (const other of [[], ean("9001830026018")]) {
    answers[10] = other;
    assert.equal(await fresh.readBarcode(0, async (d) => d), null);
  }
  answers[0] = ean("7610807125832");
  assert.equal(await fresh.readBarcode(0, () => assert.fail("read straight, not turned")), "7610807125832");
  console.log("ok: barcode readers");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
