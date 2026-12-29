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
  const { readBarcodes } = await import(pathToFileURL(join(tmp, "barcode.mjs")).href);
  const start = Date.now();
  // the camera asks, and the photo while the reader still loads: both get the code
  const [camera, photo] = await Promise.all([readBarcodes({}), later(1700).then(() => readBarcodes({}))]);
  assert.deepEqual(camera, ["7610807125832"]);
  assert.deepEqual(photo, ["7610807125832"]);
  assert(Date.now() - start < 6000);
  console.log("ok: barcode readers");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
