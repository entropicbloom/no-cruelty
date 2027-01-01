// The iOS and Android app in Chrome, and what the server does for it: npm run build && node scripts/test_app.mjs
// Builds the app's files against a small server here, which passes /api on to the built website and plays newer data.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { APP_URL, serveApp } from "./app_server.mjs";
import { DATA_FORMAT, hash } from "./app_data.mjs";

const ok = (s) => console.log(`✓ ${s}`);
const products = JSON.parse(readFileSync("data/scan-products.json", "utf8"));

// 1. Installed apps must be able to read what the server publishes: else raise DATA_FORMAT here and in lib/app-data.ts
{
  assert.equal(Number(readFileSync("lib/app-data.ts", "utf8").match(/DATA_FORMAT = (\d+)/)[1]), DATA_FORMAT);
  const fields = new Set(products.flatMap(Object.keys));
  for (const f of ["c", "id", "k", "l", "n", "p", "s"]) assert(fields.has(f), `Feld ${f} fehlt`);
  const kinds = new Set(products.map((p) => p.k)), known = ["direct", "mapped", "derived", "estimate", "floor", "fish", "plant", "none"];
  assert.deepEqual([...kinds].filter((k) => !known.includes(k)), [], "neue Art von Wert: DATA_FORMAT erhöhen");
  ok("Datenformat");
}

const SERVER = 34990, WEB = 34991, DIR = ".app-test";
const tmp = mkdtempSync(join(tmpdir(), "tw-app-"));
/** what the server publishes: null: the manifest built into the app */
let published = null;
const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    const up = http.request({ port: WEB, path: req.url, method: req.method, headers: { ...req.headers, host: `localhost:${WEB}` } }, (r) => (res.writeHead(r.statusCode, r.headers), r.pipe(res)));
    up.on("error", () => res.destroy());
    return void req.pipe(up);
  }
  // Cloudflare Pages lets any origin read its fixed files
  const send = (body) => (res.writeHead(body === undefined ? 404 : 200, { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" }), res.end(body));
  if (req.url === "/daten/app/manifest.json") return send(published ? JSON.stringify(published.manifest) : readFileSync(join(DIR, "daten/app/manifest.json")));
  send(published?.files[req.url]);
});
/** newer data: `edit` changes the index */
function publish(edit, { format = DATA_FORMAT, broken = false, made = "2999-01-01" } = {}) {
  const manifest = JSON.parse(readFileSync(join(DIR, "daten/app/manifest.json"), "utf8"));
  const list = structuredClone(products);
  edit(list);
  const text = JSON.stringify(list), path = "/daten/app/scan-products.json";
  manifest.files["scan-products.json"] = [path, hash(text)];
  published = { manifest: { ...manifest, format, made }, files: { [path]: broken ? text.slice(0, -10) : text } };
}

let web, context, browser;
try {
  execFileSync(process.execPath, ["scripts/build_app.mjs"], { env: { ...process.env, TW_APP_OUT: DIR, TW_SERVER: `http://localhost:${SERVER}` }, stdio: "ignore" });
  web = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(WEB)], { stdio: "ignore" });
  await new Promise((d) => server.listen(SERVER, d));
  for (let i = 0; ; i++) {
    if (await fetch(`http://localhost:${WEB}/`).then((r) => r.ok, () => false)) break;
    assert(i < 100, "Webserver startet nicht (npm run build?)");
    await new Promise((d) => setTimeout(d, 200));
  }

  // 2. The routes take the apps' two origins and no other
  const ask = (path, origin, method = "POST", body = "{}") => fetch(`http://localhost:${WEB}${path}`, { method, headers: { Origin: origin, "Content-Type": "application/json" }, body: method === "POST" ? body : undefined });
  for (const path of ["/api/identify", "/api/choose", "/api/miss", "/api/miss/photo"]) {
    for (const origin of ["capacitor://localhost", "https://localhost"]) {
      const pre = await ask(path, origin, "OPTIONS");
      assert.equal(pre.status, 204, `${path} ${origin}`);
      assert.equal(pre.headers.get("access-control-allow-origin"), origin);
      assert.match(pre.headers.get("access-control-allow-headers"), /content-type/i);
      const post = await ask(path, origin);
      assert.notEqual(post.status, 403, `${path} ${origin}`);
      assert.equal(post.headers.get("access-control-allow-origin"), origin);
    }
    for (const origin of ["https://example.com", "http://localhost", "capacitor://localhost.example.com"]) {
      for (const method of ["OPTIONS", "POST"]) {
        const res = await ask(path, origin, method);
        assert.equal(res.status, 403, `${path} ${method} ${origin}`);
        assert.equal(res.headers.get("access-control-allow-origin"), null);
      }
    }
  }
  ok("Routen: die Apps ja, fremde Origins nein");

  // 3. The app
  browser = await chromium.launch({ channel: "chrome", args: ["--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights"] });
  context = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, locale: "de-CH" });
  await serveApp(context, DIR);
  const opened = [], errors = [];
  await context.addInitScript(() => (window.open = (u) => void (window.__opened = [...(window.__opened ?? []), String(u)])));
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  const until = async (what, f, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { const v = await f().catch(() => false); if (v) return v; await new Promise((d) => setTimeout(d, 200)); } assert.fail(`nicht eingetreten: ${what}`); };
  const text = () => page.innerText("body");

  await page.goto(`${APP_URL}/coop/eggs`);
  await until("Seite", async () => /Eier/.test(await page.innerText("h1")) && new URL(page.url()).pathname === "/coop/eggs/");
  await page.reload();
  await until("neu geladen", async () => new URL(page.url()).pathname === "/coop/eggs/" && /Eier/.test(await page.innerText("h1")));
  await page.goto(`${APP_URL}/gibt/es/nicht`);
  await until("Start", async () => /Packung scannen/.test(await text()));
  assert(!(await page.evaluate(() => navigator.serviceWorker.getRegistration())), "kein Service Worker in der App");
  ok("Seiten werden auch direkt und nach dem Neuladen gefunden");

  // an entry with a number, found by a word of its own
  const one = products.find((p) => !p.gone && p.k === "direct" && p.s === "coop" && p.c === "eggs");
  const search = async (words) => {
    await page.goto(`${APP_URL}/`);
    await page.locator("main input:not([type=file])").first().fill(words);
    await until("Treffer", async () => (await page.locator('ul[aria-label="Treffer"] li').count()) > 0);
    return page.locator('ul[aria-label="Treffer"]').innerText();
  };
  const NEW = "Neuer Name Zebraei";
  const rename = (list) => Object.assign(list.find((p) => p.id === one.id), { l: NEW, n: [NEW] });

  publish(rename, { broken: true });
  await page.goto(`${APP_URL}/`);
  await page.waitForTimeout(2000);
  assert.doesNotMatch(await search(one.l), /Zebraei/);
  ok("halb geladene Daten zählen nicht");

  publish(rename);
  await page.goto(`${APP_URL}/`);
  await page.waitForTimeout(2000);
  assert.match(await search("Zebraei"), /Zebraei/);
  ok("neuere Daten vom Server gelten in der Suche");

  await page.locator('ul[aria-label="Treffer"] a').first().click();
  await until("Webseite", async () => (await page.evaluate(() => window.__opened))?.[0] === `http://localhost:${SERVER}/coop/eggs#${one.id}`);
  await page.goto(`${APP_URL}/coop/eggs`);
  await until("Hinweis", async () => /Neuere Werte auf/.test(await text()));
  ok("geänderte Einträge führen auf die Webseite, die Ranglisten sagen es");

  published = null;
  await page.goto(`${APP_URL}/`);
  assert.match(await search("Zebraei"), /Zebraei/);
  ok("ein älterer Stand auf dem Server ersetzt den neueren nicht");

  publish(() => {}, { made: "2999-02-01" });
  await page.goto(`${APP_URL}/`);
  await page.waitForTimeout(2000);
  await page.goto(`${APP_URL}/coop/eggs`);
  await page.waitForTimeout(1000);
  assert.doesNotMatch(await text(), /Neuere Werte auf/);
  ok("zurück zum früheren Stand");

  publish(() => {}, { format: DATA_FORMAT + 1, made: "2999-03-01" });
  await page.goto(`${APP_URL}/`);
  await until("Hinweis", async () => /Bitte die App aktualisieren/.test(await text()));
  ok("neues Datenformat: die App bittet um die neue Version");

  // Android's web view has a barcode reader whose first use ends the app: the app must not touch it
  await page.addInitScript(() => (window.BarcodeDetector = class { constructor() { window.__native = true; } async detect() { return []; } }));
  await page.goto(`${APP_URL}/scan`, { waitUntil: "networkidle" });
  await until("Scanner", async () => new URL(page.url()).pathname === "/scan/" && (await page.getByText("Packung scannen").count()) > 0);
  const { writeBarcode } = await import("zxing-wasm/writer");
  const { svg } = await writeBarcode("7627534906054", { format: "EAN13", scale: 5 });
  const picture = join(tmp, "code.png"), drawing = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  await drawing.setContent(`<body style="margin:0;display:grid;place-items:center;height:100vh">${svg}`);
  await drawing.screenshot({ path: picture });
  await drawing.close();
  await page.bringToFront();
  await page.setInputFiles("input[type=file] >> nth=1", picture);
  await until("Treffer", async () => /Lachsfilet/.test(await text()));
  assert(!(await page.evaluate(() => window.__native)), "der eingebaute Leser wurde benutzt");
  ok("Strichcode gelesen, mit zxing");

  // a real request from the app's origin, preflight and all
  published = null;
  const status = await page.evaluate((s) => fetch(`${s}/api/choose`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then((r) => r.status), `http://localhost:${SERVER}`);
  assert.equal(status, 400);
  assert.deepEqual(errors, []);
  ok("Anfrage aus der App kommt durch");
  console.log("ok: app");
} finally {
  await browser?.close().catch(() => {});
  web?.kill();
  server.closeAllConnections();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
  rmSync(DIR, { recursive: true, force: true });
}
