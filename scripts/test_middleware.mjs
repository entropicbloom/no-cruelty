// The old address leads to the same page at the new one and nowhere else: node scripts/test_middleware.mjs
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const tmp = mkdtempSync(join(tmpdir(), "tierwohl-mw-"));
try {
  const js = ts.transpileModule(readFileSync("middleware.ts", "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
  writeFileSync(join(tmp, "m.mjs"), js.replace(/^import .*next\/server.*$/m, "const NextResponse = { next: () => null, redirect: (to, status) => ({ to: String(to), status }) };"));
  const { middleware } = await import(pathToFileURL(join(tmp, "m.mjs")).href);
  const go = (host, pathname, search = "") => middleware({ headers: new Map([["host", host]]), nextUrl: { pathname, search } });
  for (const host of ["tierwohl.flaessig.com", "www.tierwohlcheck.ch", "tierwohl.flaessig.com:443"])
    for (const [path, search] of [["/", ""], ["/coop/pork", "?a=1"], ["/llms.txt", ""], ["//example.com/x", ""], ["/\\example.com", ""], ["/@example.com", ""]]) {
      const r = go(host, path, search);
      assert.equal(r.status, 308);
      assert.equal(new URL(r.to).host, "tierwohlcheck.ch", `${host}${path} -> ${r.to}`);
      assert.equal(r.to, `https://tierwohlcheck.ch${path}${search}`);
    }
  for (const host of ["tierwohlcheck.ch", "abc.no-cruelty.pages.dev", "localhost:3000", ""]) assert.equal(go(host, "/"), null, host);
  console.log("ok: redirects");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
