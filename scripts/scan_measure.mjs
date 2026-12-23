// Measures the photo scanner end to end on photos the live model has read: search, second look, decision.
//   node scripts/scan_measure.mjs <dir> [tune|test]     V=1 lists the errors, LOOK=url asks for missing second looks there
// MODE=0|1|2 runs one shop mode only, OUT=file writes every answer (input of scan_report.mjs)
// dir: truth.json [{n, set, half, shop, ids, name, source}], reads.json {n: answer of /api/identify}, looks.json (cache, written)
// Two kinds of error, never merged: not detected although we have it, and wrongly detected (same rating / wrong rating).
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const [dir, half] = process.argv.slice(2);
const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const tmp = mkdtempSync(join(tmpdir(), "tierwohl-scan-"));
try {
  writeFileSync(join(tmp, "taxonomy.json"), readFileSync("lib/taxonomy.json"));
  for (const f of ["base", "products"]) {
    const js = ts.transpileModule(readFileSync(`${process.env.LIB ?? "lib"}/${f}.ts`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
    writeFileSync(join(tmp, `${f}.mjs`), js.replace('from "./base"', 'from "./base.mjs"').replace('from "./taxonomy.json"', 'from "./taxonomy.json" with { type: "json" }'));
  }
  const m = await import(pathToFileURL(join(tmp, "products.mjs")).href);
  const index = json("data/scan-products.json"), others = json("data/scan-others.json");
  const by = Object.fromEntries(index.map((p) => [p.id, p]));
  const truth = json(join(dir, "truth.json")).filter((t) => !half || t.half === half), reads = json(join(dir, "reads.json"));
  for (let i = truth.length; i--; ) if (!reads[truth[i].n]?.pack) truth.splice(i, 1);
  // one process per MODE can run at the same time: each writes its own file, all read all
  const lookFile = join(dir, `looks${process.env.MODE ?? ""}.json`);
  const looks = Object.assign({}, ...readdirSync(dir).filter((f) => /^looks\d?\.json$/.test(f)).map((f) => json(join(dir, f))));
  let asked = 0, missing = 0;
  async function look(pack, lines) {
    const { shop, brand, name, nameDe, words, labels } = pack;
    const body = JSON.stringify({ pack: { shop, brand, name, nameDe, words, labels }, candidates: lines });
    const key = createHash("sha1").update(body).digest("hex");
    if (key in looks) return looks[key];
    if (!process.env.LOOK) return missing++, null;
    const res = await fetch(`${process.env.LOOK}/api/choose`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    asked++;
    const choice = res.ok ? (await res.json()).choice : null;
    if (typeof choice === "number") looks[key] = choice;
    if (asked % 20 === 0) writeFileSync(lookFile, JSON.stringify(looks));
    return choice ?? null;
  }
  const NEXT = { migros: "coop", coop: "migros", aldi: "lidl", lidl: "aldi", denner: "migros" };
  const modes = { "ohne Laden": () => null, "richtiger Laden": (t) => t.shop, "falscher Laden": (t) => NEXT[t.shop] ?? "coop" };
  const rating = (p) => `${p?.p ?? "-"}/${p?.a ?? "-"}`;
  async function run(t, inShop) {
    const r = reads[t.n], pack = { ...r.pack, inShop };
    const names = m.findProducts(index, others, pack);
    let list = [], choice = null;
    if (!m.settled(names)) {
      list = m.candidates(index, others, pack);
      if (list.length) choice = await look({ ...pack, shop: (m.packShop?.(pack)) ?? inShop ?? pack.shop }, list.map(m.candidateLine));
    }
    const res = m.withChoice(names, list, choice);
    const v = m.verdict ? m.verdict(index, others, pack, res, choice, { level: process.env.LEVEL || undefined, ask: list.length > 0 && choice == null }) : { sure: res.hits.length > 0 && !res.other, hits: res.hits.length ? res.hits : (res.near ?? []), other: res.other };
    return { ...v, label: r.matches[0]?.entry };
  }
  const COLS = ["richtig", "unsicher, richtiger dabei", "nicht erkannt", "falsch, gleiche Bewertung", "falsche Bewertung"];
  const table = {}, bySet = {}, log = [];
  for (const [mode, shopOf] of Object.entries(modes).filter((_, i) => process.env.MODE == null || i === Number(process.env.MODE))) {
    const rows = (table[mode] = Object.fromEntries(COLS.map((c) => [c, 0]))), none = { "still": 0, "nur als Frage": 0, "falsch bewertet": 0 };
    const out = [];
    for (let i = 0; i < truth.length; i += 8) out.push(...(await Promise.all(truth.slice(i, i + 8).map(async (t) => [t, await run(t, shopOf(t))]))));
    for (const [t, v] of out) {
      const twinOf = (i) => index.filter((p) => p.l === by[i]?.l && rating(p) === rating(by[i])).map((p) => p.id);
      const right = new Set(t.ids.flatMap(twinOf)), want = new Set(t.ids.map((i) => rating(by[i])));
      const legible = t.set !== "rueckseite" && t.set !== "ohne-packung" && !t.article_missing;
      let what;
      const top = v.sure ? v.hits[0]?.product : null;
      const labelSays = !v.sure && !v.other && !v.hits.length && v.label ? v.label.metrics?.points : undefined;
      if (!t.ids.length || !legible) {
        what = top ? (want.has(rating(top)) ? "falsch, gleiche Bewertung" : "falsch bewertet") : v.hits.length ? "nur als Frage" : "still";
        if (top && right.has(top.id)) what = "still";
        none[what] = (none[what] ?? 0) + 1;
      } else {
        what = top ? (right.has(top.id) ? COLS[0] : want.has(rating(top)) ? COLS[3] : COLS[4])
          : v.hits.some((h) => right.has(h.product.id)) ? COLS[1]
          : labelSays != null && ![...want].some((w) => w === `${labelSays}/-`) ? COLS[4] : COLS[2];
        rows[what]++;
        ((bySet[`${t.set}, ${mode}`] ??= Object.fromEntries(COLS.map((c) => [c, 0]))))[what]++;
      }
      log.push({
        n: t.n, mode, error: what, expected: t.ids.map((i) => `${by[i]?.s}: ${by[i]?.l} (${rating(by[i])})`), sure: !!v.sure,
        actual: v.hits.slice(0, 3).map((h) => `${h.product.s}: ${h.product.l} (${rating(h.product)})`), ...(v.other ? { other: `${v.other.store}: ${v.other.article}` } : {}), ...(v.sign ? { sign: v.sign } : {}),
      });
      if (process.env.V && what !== COLS[0] && what !== "still" && (!process.env.M || mode === process.env.M))
        console.log(t.n, mode, "|", what, "|", [reads[t.n].pack.shop, reads[t.n].pack.brand, reads[t.n].pack.name, (reads[t.n].pack.labels ?? []).join("+")].join(" / "), "| soll", t.ids.map((i) => `${by[i]?.l} ${rating(by[i])}`).join(" + ") || t.name, "| ist", v.hits.slice(0, 3).map((h) => `${h.score.toFixed(2)} ${h.product.s}:${h.product.l} ${rating(h.product)} [${h.article}]`).join(" ; "), v.other ? `ANDERER ${v.other.article}` : "", labelSays != null ? `LABEL ${v.label.label} ${labelSays}` : "");
    }
    rows["|"] = ""; Object.assign(rows, Object.fromEntries(Object.entries(none).map(([k, n]) => [`ohne Antwort: ${k}`, n])));
  }
  console.table(table);
  if (process.env.SETS) console.table(bySet);
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(log));
  if (asked) writeFileSync(lookFile, JSON.stringify(looks));
  console.log("second looks asked", asked, "missing", missing);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
