// The home screen version without a network and across two versions, in Chrome: node scripts/test_offline.mjs
// Builds the app twice (A, B) and puts a small server in front that shows one of them, is slow, fails or is down.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const env = (b) => ({ ...process.env, TW_BUILD: b, TW_DIST: `.next-${b}` });
const PORT = { A: 34981, B: 34982 }, FRONT = 34980, servers = [];
let show = "A", mode = "ok", cut = null;
const front = http.createServer((req, res) => {
  const asset = /^\/(_next\/static|strichcodes)\//.test(req.url);
  if (mode === "down" || (cut && cut.test(req.url))) return void req.socket.destroy();
  if (mode === "slow" && !asset && !req.url.startsWith("/version")) return void setTimeout(() => pass(req, res), 9000);
  if (mode === "broken" && !asset) return void res.writeHead(503).end("busy");
  // both servers share public/: the one shown says which build it is
  if (req.url.startsWith("/version.json")) return void res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ build: show }));
  pass(req, res);
});
const pass = (req, res) => {
  const up = http.request({ port: PORT[show], path: req.url, method: req.method, headers: req.headers }, (r) => (res.writeHead(r.statusCode, r.headers), r.pipe(res)));
  up.on("error", () => res.destroy());
  req.pipe(up);
};
const profile = mkdtempSync(join(tmpdir(), "tw-offline-"));
let context;
const open = async () => {
  context = await chromium.launchPersistentContext(profile, { channel: "chrome", viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "de-CH" });
  await context.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  const page = context.pages()[0] ?? (await context.newPage());
  return page;
};
const url = `http://localhost:${FRONT}/`;
const build = (page) => page.evaluate(() => document.documentElement.dataset.build);
const kept = (page) => page.evaluate(async () => { const all = []; for (const n of await caches.keys()) if (await (await caches.open(n)).match("/")) all.push(n); return all.join(); });
const until = async (what, f, ms = 45000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await f().catch(() => undefined); if (v) return v; await new Promise((d) => setTimeout(d, 300)); } assert.fail(`nicht eingetreten: ${what}`); };
const code = async (page, number) => {
  const { writeBarcode } = await import("zxing-wasm/writer");
  const { svg } = await writeBarcode(number, { format: "EAN13", scale: 5 });
  const file = join(profile, `${number}.png`), p = await context.newPage();
  await p.setContent(`<body style="margin:0;display:grid;place-items:center;height:100vh">${svg}`);
  await p.screenshot({ path: file }); await p.close();
  await page.bringToFront();
  await page.setInputFiles("input[type=file] >> nth=1", file);
  await page.waitForSelector("[data-result], main [role=alert]", { timeout: 20000 });
  return page.innerText("main");
};
const tsconfig = readFileSync("tsconfig.json"); // next adds the folders of the builds to it
const ok = (s) => console.log(`✓ ${s}`);
try {
  for (const b of ["A", "B"]) {
    rmSync(`.next-${b}`, { recursive: true, force: true });
    execFileSync("npm", ["run", "build"], { env: env(b), stdio: "ignore" });
  }
  for (const b of ["A", "B"]) servers.push(spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(PORT[b])], { env: env(b), stdio: "ignore" }));
  await new Promise((d) => front.listen(FRONT, d));
  for (const b of ["A", "B"]) await until(`Server ${b}`, async () => (await fetch(`http://localhost:${PORT[b]}/`)).ok);

  let page = await open();
  await page.goto(url);
  assert.equal(await build(page), "A");
  // cut off while storing: the half copy must not count
  cut = /^\/strichcodes\/3/;
  await page.waitForTimeout(9000);
  assert.equal(await kept(page), "");
  cut = null;
  await page.evaluate(() => dispatchEvent(new Event("online")));
  await until("Kopie A", async () => (await kept(page)) === "tw-A");
  ok("abgebrochenes Speichern zählt nicht und geht weiter");

  await context.close();
  mode = "down";
  page = await open();
  await page.goto(url);
  await until("Zeile Offline", async () => /Offline, Stand/.test(await page.innerText("body")));
  assert.match(await code(page, "7627534906054"), /Lachsfilet[\s\S]*Alternative/);
  ok("ohne Netz neu gestartet und Lachs gescannt");
  await page.goto(url);
  await page.locator("main input:not([type=file])").first().fill("salami");
  await until("Suche", async () => /Salami/.test(await page.innerText("main")));
  await page.goto(`${url}coop/lachs`);
  assert.match(await page.innerText("body"), /Ohne Verbindung geht diese Seite nicht/);
  ok("Suche geht, andere Seiten sagen, dass sie das Netz brauchen");

  show = "B"; mode = "ok";
  await page.goto(url);
  assert.equal(await build(page), "B");
  await until("Kopie B", async () => (await kept(page)) === "tw-B");
  assert.deepEqual(await page.evaluate(() => caches.keys()), ["tw-B"]);
  ok("mit Netz sofort die neue Version, die alte Kopie ist weg");

  mode = "down";
  await page.goto(url);
  assert.equal(await build(page), "B");
  assert.match(await code(page, "7627534906054"), /Lachsfilet/);
  ok("danach ist auch offline die neue da");

  mode = "ok"; show = "A"; // also the way back to an earlier version
  await page.evaluate(() => dispatchEvent(new Event("online")));
  await page.waitForTimeout(1500);
  assert.equal(await build(page), "B"); // a result is on the screen
  await page.evaluate(() => {
    const now = Date.now(), set = (s) => { Object.defineProperty(document, "visibilityState", { value: s, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); };
    set("hidden"); Date.now = () => now + 31 * 60000; set("visible");
  });
  await until("lädt sich neu", async () => (await build(page)) === "A");
  ok("offene App: kein Neuladen mitten im Ergebnis, nach einer Pause schon");

  await until("Kopie A", async () => (await kept(page)) === "tw-A");
  show = "B"; mode = "slow";
  let t = Date.now();
  await page.goto(url);
  assert.equal(await build(page), "A");
  assert(Date.now() - t < 7000);
  mode = "ok";
  await until("nachgeholt", async () => (await build(page)) === "B");
  ok("langsames Netz: nach 4 Sekunden die Kopie, die neue Version kommt von selbst nach");

  await until("Kopie B", async () => (await kept(page)) === "tw-B");
  mode = "broken";
  await page.goto(url);
  assert.equal(await build(page), "B");
  ok("Server gestört: die Kopie");
  console.log("ok: offline");
} finally {
  await context?.close().catch(() => {});
  writeFileSync("tsconfig.json", tsconfig);
  servers.forEach((s) => s.kill());
  front.closeAllConnections(); front.close();
  rmSync(profile, { recursive: true, force: true });
  for (const b of ["A", "B"]) rmSync(`.next-${b}`, { recursive: true, force: true });
}
