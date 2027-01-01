// The product data the apps may take over without a new version in the stores, with a manifest (lib/app-data.ts).
// Runs before every build of the website (public/daten/app/) and of the app.
import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";

/** as in lib/app-data.ts */
export const DATA_FORMAT = 1;
export function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}

/** what the pages of the app are drawn from (lib/app-data.ts) */
const PAGE_DATA = ["data/shop-catalog.json", "data/scan-products.json", "data/scan-others.json", "data/elsewhere.json", "data/gear.json", "data/moved.json", "research/fish-gear.json"];

export function writeAppData(root = join(import.meta.dirname, "..")) {
  const out = join(root, "public/daten/app");
  mkdirSync(out, { recursive: true });
  const files = {};
  const add = (name, file, path) => (files[name] = [path, hash(readFileSync(join(root, file), "utf8"))]);
  for (const file of PAGE_DATA) {
    const name = file.split("/")[1];
    copyFileSync(join(root, file), join(out, name));
    add(name, file, `/daten/app/${name}`);
  }
  for (const f of readdirSync(join(root, "public/strichcodes")).filter((f) => f.endsWith(".json")).sort()) add(`strichcodes/${f}`, `public/strichcodes/${f}`, `/strichcodes/${f}`);
  writeFileSync(join(out, "manifest.json"), JSON.stringify({ format: DATA_FORMAT, made: new Date().toISOString(), files }) + "\n");
}

if (process.argv[1] === import.meta.filename) writeAppData();
