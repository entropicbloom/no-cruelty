// The data of the product pages (/produkt?id=…), before every build: public/produktdaten/<last two characters of the id>.json, from lib/product.ts.
// No route of Next: next-on-pages takes a route with a parameter for a function, and the catalog is too large for one.
const { mkdirSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const ts = require("typescript");

require.extensions[".ts"] = (module, file) =>
  module._compile(ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, file);

const { PARTS, partData } = require("../lib/product.ts");
const out = join(__dirname, "../public/produktdaten");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const part of PARTS) writeFileSync(join(out, `${part}.json`), JSON.stringify(partData(part)));
console.log(`ok: ${PARTS.length} files of product data`);
