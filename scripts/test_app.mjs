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
let published = null, down = false;
const server = http.createServer((req, res) => {
  if (down) return void req.socket.destroy();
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
/** newer data: `edit` changes the search index and the catalog the pages are drawn from */
function publish(edit, { format = DATA_FORMAT, broken = false, made = "2999-01-01" } = {}) {
  const manifest = JSON.parse(readFileSync(join(DIR, "daten/app/manifest.json"), "utf8"));
  const data = { index: structuredClone(products), catalog: JSON.parse(readFileSync("data/shop-catalog.json", "utf8")) };
  edit(data);
  const files = {};
  for (const [name, value] of [["scan-products.json", data.index], ["shop-catalog.json", data.catalog]]) {
    const text = JSON.stringify(value), path = `/daten/app/${name}`;
    manifest.files[name] = [path, hash(text)];
    files[path] = broken ? text.slice(0, -10) : text;
  }
  published = { manifest: { ...manifest, format, made }, files };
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
  const errors = [];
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

  // back from a product: the list is there at once, where it was scrolled
  await page.goto(`${APP_URL}/coop`);
  await page.getByRole("link", { name: /^Eier/ }).first().click();
  await until("Liste", async () => new URL(page.url()).pathname === "/coop/eggs/" && /Eier/.test(await page.innerText("h1")));
  await page.goto(`${APP_URL}/rangliste`);
  await page.locator('a[href^="/rangliste/"]').first().waitFor();
  await page.evaluate(() => scrollTo(0, 900));
  await page.waitForTimeout(500);
  // clicked in the page: Playwright's click would scroll first
  await page.evaluate(() => document.querySelectorAll('a[href^="/rangliste/"]')[12].click());
  await until("Gruppe", async () => new URL(page.url()).pathname.split("/").filter(Boolean).length === 2);
  await page.goBack();
  await until("zurück an dieselbe Stelle", async () => Math.abs((await page.evaluate(() => scrollY)) - 900) < 120);
  ok("zurück zur Liste an dieselbe Stelle");

  // two entries with different numbers, named by the store alone
  const [one, two] = [...new Map(products.filter((p) => !p.gone && p.k === "direct" && p.s === "coop" && p.c === "eggs" && !/Region/.test(p.l)).map((p) => [p.p, p])).values()].sort((x, y) => x.p - y.p);
  assert(one && two);
  const search = async (words) => {
    await page.goto(`${APP_URL}/`);
    await page.locator("main input:not([type=file])").first().fill(words);
    await page.waitForTimeout(1200);
    return (await page.locator('ul[aria-label="Treffer"]').allInnerTexts()).join();
  };
  const shown = () => page.evaluate(() => [...document.querySelectorAll("main [id]")].map((e) => e.id));
  const list = async (path = "/coop/eggs") => {
    await page.goto(APP_URL + path);
    await until("Liste", async () => (await page.locator("main h1").count()) > 0);
    await page.waitForTimeout(500);
    return shown();
  };
  const value = (id) => page.evaluate((id) => document.getElementById(id)?.innerText, id);
  const start = async () => {
    await page.goto(`${APP_URL}/`);
    await page.waitForTimeout(2500);
  };
  const before = await list(), beforeValue = await value(two.id);
  assert(before.indexOf(one.id) >= 0 && before.indexOf(one.id) < before.indexOf(two.id));

  /** the worse of the two becomes the best, the better one leaves, a new one joins */
  const change = ({ index, catalog }) => {
    const item = (id) => catalog.items.find((i) => i.id === id);
    Object.assign(item(two.id), { points: 1, label: "Zebraei" });
    Object.assign(index.find((p) => p.id === two.id), { p: 1, n: ["Zebraei"], l: "Zebraei" });
    catalog.items.push({ ...item(two.id), id: "neu-zebra", label: "Zweites Zebraei", points: 2 });
    catalog.items = catalog.items.filter((i) => i.id !== one.id);
    index.splice(index.findIndex((p) => p.id === one.id), 1);
  };
  const checkNew = async () => {
    const ids = await list();
    assert(ids.includes("neu-zebra"), "neues Produkt fehlt");
    assert(!ids.includes(one.id), "entferntes Produkt steht noch da");
    assert.equal(ids[0], two.id, "Reihenfolge");
    assert.notEqual(await value(two.id), beforeValue);
    assert.match(await value(two.id), /98/);
  };

  publish(change, { broken: true });
  await start();
  assert.deepEqual(await list(), before);
  ok("kaputte Antwort: es bleibt alles, wie es war");

  // the update arrives while a list is on the screen
  published = null;
  await list();
  publish(change);
  await page.evaluate(() => dispatchEvent(new Event("online")));
  await page.waitForTimeout(2500);
  assert.deepEqual(await shown(), before);
  await page.getByRole("link", { name: /Eier in allen fünf Läden/ }).click();
  await until("nächste Seite", async () => /Zebraei/.test(await text()));
  ok("neuere Daten sortieren nichts unter dem Finger um und gelten ab der nächsten Seite");
  await checkNew();
  assert.match(await search("Zebraei"), /Zebraei/);
  ok("geänderter Wert, neues und entferntes Produkt, neue Reihenfolge");

  down = true;
  await start();
  await checkNew();
  ok("ohne Netz: der neuste gespeicherte Stand, gleich beim Öffnen");
  const fresh = await browser.newContext({ viewport: { width: 390, height: 664 } });
  await serveApp(fresh, DIR);
  const first = await fresh.newPage();
  await first.goto(`${APP_URL}/coop/eggs`);
  await first.locator("main h1").waitFor();
  assert.deepEqual(await first.evaluate(() => [...document.querySelectorAll("main [id]")].map((e) => e.id)), before);
  await fresh.close();
  down = false;
  ok("erster Start ohne Netz: die eingebauten Daten");

  // the server goes back to a state older than the stored one
  publish(() => {}, { made: "2998-01-01" });
  await start();
  assert.deepEqual(await list(), before);
  publish(change);
  await start();
  await checkNew();
  published = null;
  await start();
  assert.deepEqual(await list(), before);
  ok("zurück zum früheren Stand auf dem Server, auch bis hinter die App-Version");

  // data no page can draw: back to the built in, and that state is not taken again
  publish(({ catalog }) => (catalog.items = null), { made: "2999-01-15" });
  await start();
  await until("eingebaute Daten", async () => (await list()).length === before.length);
  await start();
  assert.deepEqual(await list(), before);
  errors.length = 0;
  ok("unbrauchbare Daten: weg damit, die App läuft mit den eingebauten weiter");

  await page.goto(`${APP_URL}/quellen`);
  await page.locator('a[href="/llms.txt"]').waitFor({ state: "attached" });
  await page.evaluate(() => {
    window.open = (u) => void (window.__opened = String(u));
    document.querySelector('a[href="/llms.txt"]').click();
  });
  assert.equal(await page.evaluate(() => window.__opened), `http://localhost:${SERVER}/llms.txt`);
  // also while newer data waits for the next page
  publish(() => {}, { made: "2999-03-01" });
  await page.evaluate(() => dispatchEvent(new Event("online")));
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    window.__opened = "";
    document.querySelector('a[href="/llms.txt"]').click();
  });
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.__opened), `http://localhost:${SERVER}/llms.txt`);
  assert.equal(new URL(page.url()).pathname.replace(/\/$/, ""), "/quellen");
  ok("die Textfassungen öffnen die Website, auch wenn neue Daten warten");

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
