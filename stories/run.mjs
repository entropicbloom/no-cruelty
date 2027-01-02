// Plays the user stories in stories/stories.json in Chrome, at the size of a phone.
//   node stories/run.mjs                          all, on the live site, free: what the model read is replayed
//   node stories/run.mjs --base http://localhost:3000 eier lachs     only stories whose id contains one of the words
//   node stories/run.mjs --live [words]           the photos go to the model again (about $0.02 each)
//   node stories/run.mjs --record [words]         like --live, and keeps what the model read in stories/readings/
// Pictures of every story: stories/out/. Nothing is written to the database: /api/miss is answered here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const here = import.meta.dirname, args = process.argv.slice(2);
const at = args.indexOf("--base"), BASE = at < 0 ? "https://tierwohlcheck.ch" : args.splice(at, 2)[1].replace(/\/$/, "");
const record = args.includes("--record"), live = record || args.includes("--live");
const only = args.filter((a) => !a.startsWith("--"));
const { photos, stories } = JSON.parse(readFileSync(join(here, "stories.json"), "utf8"));
const cache = join(homedir(), ".cache", "tierwohl-stories"), out = join(here, "out");
mkdirSync(cache, { recursive: true });
mkdirSync(out, { recursive: true });
// Francesco's own photos («lokal:<file>»): not in git, the repository is public. Stories with them are skipped without the folder.
const OWN = process.env.TIERWOHL_TESTFOTOS ?? join(homedir(), "Documents", "repos", "no-cruelty-testfotos");
const ownFile = (name) => (photos[name]?.startsWith("lokal:") ? join(OWN, photos[name].slice(6)) : null);
const SHOPS = { migros: "Migros", coop: "Coop", aldi: "Aldi", lidl: "Lidl", denner: "Denner" };
const plain = (s) => s.replace(/\u00ad/g, "").replace(/\s+/g, " ").toLowerCase();

/** The pack photo, kept after the first download */
async function photoFile(name) {
  if (ownFile(name)) return ownFile(name);
  const file = join(cache, `${name}.jpg`);
  if (!existsSync(file)) {
    const res = await fetch(photos[name], { signal: AbortSignal.timeout(180000) });
    if (!res.ok) throw new Error(`Foto ${name}: ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}
/** A picture of an EAN-13 barcode */
async function codeFile(browser, code) {
  const file = join(cache, `code-${code}.png`);
  if (existsSync(file)) return file;
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const P = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"][code[0]];
  const flip = (s) => [...s].map((c) => (c === "1" ? "0" : "1")).join("");
  const left = [...code.slice(1, 7)].map((d, i) => (P[i] === "L" ? L[d] : [...flip(L[d])].reverse().join(""))).join("");
  const bars = `101${left}01010${[...code.slice(7)].map((d) => flip(L[d])).join("")}101`;
  const rects = [...bars].map((b, i) => (b === "1" ? `<rect x="${200 + i * 7}" y="300" width="7" height="260"/>` : "")).join("");
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1100" height="900">${rects}</svg>`);
  await page.screenshot({ path: file });
  await page.close();
  return file;
}

/** A picture of a square code as on fresh fish: GS1 DataMatrix, "[01]" and 14 digits, then batch, date and so on */
async function squareFile(browser, text) {
  const { writeBarcode } = await import("zxing-wasm/writer");
  const { svg, error } = await writeBarcode(text, { format: "DataMatrix", options: "gs1", scale: 6 });
  if (error) throw new Error(`Code ${text}: ${error}`);
  const file = join(out, "quadratischer-code.png"), page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.setContent(`<body style="margin:0;display:grid;place-items:center;height:100vh">${svg}`);
  await page.screenshot({ path: file });
  await page.close();
  return file;
}

async function play(browser, story) {
  const wide = story.screen === "wide";
  const context = await browser.newContext(wide ? { viewport: { width: 1280, height: 800 }, locale: "de-CH", permissions: ["camera"] } : { viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "de-CH", permissions: ["camera"] });
  // a barcode reader that fails: the phone's own never answers, or there is none that finds and the other one never loads
  if (story.leser) {
    await context.addInitScript((kind) => {
      if (!window.BarcodeDetector) return;
      BarcodeDetector.prototype.detect = kind === "haengt" ? () => new Promise(() => {}) : async () => [];
    }, story.leser);
    if (story.leser === "ohne-wasm") await context.route("**/*.wasm", () => {});
  }
  const page = await context.newPage(), wrong = [];
  let allowed = false, replies = null, sending = "ok";
  page.on("pageerror", (e) => wrong.push(`Fehler in der Seite: ${e.message}`));
  page.on("response", (r) => r.status() >= 400 && !allowed && wrong.push(`${r.status()} ${r.url()}`));
  const json = (route, status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  await context.route("**/api/miss**", (route) => (sending === "ok" ? json(route, 200, { number: "AB12CD" }) : json(route, 500, {})));
  await context.route(/\/api\/(identify|choose)/, async (route) => {
    const choose = route.request().url().includes("choose");
    if (story.limit) return json(route, 429, { error: "limit" });
    if (!live || story.gelesen) {
      if (!choose) return replies?.identify ? json(route, 200, replies.identify) : (wrong.push("keine Aufnahme: --record"), json(route, 500, {}));
      // the list can change with the data: the line counts, not its place
      const place = route.request().postDataJSON().candidates.indexOf(replies?.choose);
      return json(route, 200, { choice: replies?.choose === "" ? 0 : place < 0 ? null : place + 1 });
    }
    const res = await route.fetch(), body = await res.json();
    if (record && res.ok()) {
      if (choose) replies.choose = body.choice === 0 ? "" : route.request().postDataJSON().candidates[body.choice - 1] ?? null; // counted from 1, 0: none fits
      else replies.identify = body;
    }
    return route.fulfill({ response: res, json: body });
  });
  // an own photo never goes to the model: it is read on the phone, or the story fails.
  // Registered last: Playwright asks the last route first.
  if (story.steps.some((s) => s.foto && ownFile(s.foto))) {
    await context.route(/\/api\/(identify|choose)$/, (route) => {
      wrong.push("das Foto wurde nicht auf dem Gerät gelesen (nicht an das Modell geschickt)");
      return route.abort();
    });
  }
  const main = async () => plain(await page.innerText("main"));
  const see = async (words, wanted) => {
    for (const w of words) {
      const found = await page.waitForFunction(([w, wanted]) => document.querySelector("main").innerText.replace(/\u00ad/g, "").replace(/\s+/g, " ").toLowerCase().includes(w) === wanted, [plain(w), wanted], { timeout: 6000 }).then(() => true, () => false);
      if (!found) wrong.push(`${wanted ? "fehlt" : "steht da"}: «${w}»`);
    }
  };
  const search = page.locator("main input:not([type=file])").first();
  await page.goto(BASE, { waitUntil: "networkidle" });
  let n = 0;
  const shot = () => page.screenshot({ path: join(out, `${story.id}-${++n}.png`) });
  for (const step of story.steps) {
    const [what, value] = Object.entries(step)[0];
    allowed = sending !== "ok" || !!story.limit;
    if (what === "laden") await page.click(`main button:has(img[alt="${SHOPS[value]}"])`);
    else if (what === "foto" || what === "strichcode" || what === "quadratcode") {
      const file = what === "foto" ? await photoFile(value) : what === "quadratcode" ? await squareFile(browser, value) : await codeFile(browser, value), kept = join(here, "readings", `${value}.json`);
      replies = story.gelesen ? { identify: { pack: { barcode: null, shop: null, brand: null, words: [], labels: [], ...story.gelesen }, matches: [] } } : !record && existsSync(kept) ? JSON.parse(readFileSync(kept, "utf8")) : {};
      await page.setInputFiles("input[type=file] >> nth=1", file);
      await page.waitForSelector("[data-result], main [role=alert]", { timeout: story.leser ? 12000 : 60000 }).catch(() => wrong.push(`keine Antwort nach ${story.leser ? 12 : 60} Sekunden`));
      await page.waitForTimeout(900);
      if (record && !story.gelesen && replies.identify) writeFileSync(kept, JSON.stringify(replies) + "\n");
    } else if (what === "suche") {
      await search.click();
      await search.fill(value);
      await page.waitForTimeout(1200);
    } else if (what === "tippe") await page.locator("main").getByText(value, { exact: false }).first().click().then(() => page.waitForTimeout(1200));
    else if (what === "zurueck") await page.goBack().then(() => page.waitForTimeout(1200));
    else if (what === "oeffne") await page.goto(BASE + value, { waitUntil: "networkidle" });
    else if (what === "kamera") await page.locator("main button").filter({ hasText: value }).first().click().then(() => page.waitForTimeout(1500)); // Chrome's invented camera picture
    else if (what === "ganzImBild") {
      const box = await page.locator(value).first().boundingBox(), high = page.viewportSize().height;
      if (!box || box.y < 0 || box.y + box.height > high) wrong.push(`${value} ist nicht ganz im Bild (y ${Math.round(box?.y ?? -1)} bis ${Math.round((box?.y ?? 0) + (box?.height ?? 0))} von ${high})`);
    } else if (what === "scrolle") await page.evaluate((y) => window.scrollTo(0, y), value);
    else if (what === "netz") sending = value; // "weg": sending the photo fails
    else if (what === "sieht") await see(value, true);
    else if (what === "siehtNicht") await see(value, false);
    else if (what === "reihenfolge") {
      const text = await main(), places = value.map((w) => text.indexOf(plain(w)));
      if (places.some((p, i) => p < 0 || (i && p < places[i - 1]))) wrong.push(`Reihenfolge: ${value.join(" vor ")}`);
    } else if (what === "ueberTastatur") {
      // the lower part of a phone is covered while typing
      const box = await page.locator("main").getByText(value, { exact: false }).first().boundingBox();
      if (!box || box.y < 0 || box.y + box.height > 340) wrong.push(`«${value}» liegt unter der Tastatur (y ${Math.round(box?.y ?? -1)})`);
    } else if (what === "untereinander") {
      const [a, b] = await Promise.all(value.map((s) => page.locator(s).first().boundingBox()));
      if (!a || !b || a.y + a.height > b.y) wrong.push(`${value.join(" steht nicht über ")}`);
    } else if (what === "getrennt") {
      const hit = await page.evaluate(([a, b]) => {
        const range = document.createRange();
        range.selectNodeContents(document.querySelector(a));
        const texts = [...range.getClientRects()], parts = [...document.querySelectorAll(`${b} path, ${b} ellipse, ${b} circle, ${b} rect`)].filter((e) => !e.closest("defs, clipPath, mask")).map((e) => e.getBoundingClientRect());
        return !parts.length || texts.some((t) => parts.some((p) => p.width && t.left < p.right && t.right > p.left && t.top < p.bottom && t.bottom > p.top));
      }, value);
      if (hit) wrong.push(`${value.join(" und ")} berühren sich`);
    } else throw new Error(`${story.id}: unbekannter Schritt ${what}`);
    if (!/^(sieht|siehtNicht|reihenfolge|ueberTastatur|getrennt|netz|ganzImBild|untereinander)$/.test(what)) {
      await shot();
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wrong.push("die Seite ist breiter als der Bildschirm");
    }
  }
  await context.close();
  return [...new Set(wrong)];
}

const browser = await chromium.launch({ channel: "chrome", args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
let bad = 0, count = 0, skipped = 0;
for (const story of stories) {
  if (only.length && !only.some((w) => story.id.includes(w))) continue;
  if (story.steps.some((s) => s.foto && ownFile(s.foto) && !existsSync(ownFile(s.foto)))) {
    console.log(`– ${story.id}: übersprungen, Testfoto fehlt in ${OWN}`);
    skipped++;
    continue;
  }
  count++;
  const wrong = await play(browser, story).catch((e) => [e.message.split("\n")[0]]);
  console.log(`${wrong.length ? "✗" : "✓"} ${story.id}: ${story.geschichte}`);
  for (const w of wrong) console.log(`    ${w}`);
  if (wrong.length) bad++;
}
await browser.close();
console.log(`\n${count - bad} von ${count} gut${skipped ? `, ${skipped} übersprungen` : ""} (${BASE}${live ? ", Fotos neu gelesen" : ""})`);
process.exit(bad ? 1 : 0);
