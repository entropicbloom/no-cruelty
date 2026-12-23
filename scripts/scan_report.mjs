// Keeps a run of scan_measure.mjs in the repository and puts all runs side by side.
//   node scripts/scan_report.mjs <run name> <commit> <threshold> <dir> <OUT files...>
// Writes research/scan-tests/pictures.json (links and checksums, never the pictures), runs/<run name>.json and README.md.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [run, commit, threshold, dir, ...parts] = process.argv.slice(2);
const OUT = "research/scan-tests", json = (f) => JSON.parse(readFileSync(f, "utf8"));
mkdirSync(join(OUT, "runs"), { recursive: true });
const truth = json(join(dir, "truth.json"));
const PHONE = new Set(["handyfoto", "handyfoto mehrere", "ohne-eintrag", "kassenzettel"]), CLEAN = new Set(["migros-schwein", "listenbild ohne eintrag"]);
const kind = (t) => (PHONE.has(t.set) ? "Handyfoto im Laden" : CLEAN.has(t.set) ? "Produktbild" : t.set === "schlecht" ? "Nutzerfoto, künstlich verschlechtert" : "Nutzerfoto");
const pictures = truth.map((t) => ({
  n: t.n, kind: kind(t), set: t.set, group: t.gruppe, shop: t.shop, half: t.half, source: t.source, sha1: createHash("sha1").update(readFileSync(t.file)).digest("hex"), ...(t.fix ? { note: t.fix } : {}),
}));
writeFileSync(join(OUT, "pictures.json"), `[\n${pictures.map((p) => JSON.stringify(p)).join(",\n")}\n]\n`);
const answers = parts.flatMap(json);
const model = "claude-sonnet-5-5, zweiter Blick claude-haiku-5-5";
writeFileSync(join(OUT, "runs", `${run}.json`), `{"run":${JSON.stringify(run)},"date":"${run.slice(0, 10)}","commit":"${commit}","model":"${model}","threshold":"${threshold}","answers":[\n${answers.map((a) => JSON.stringify(a)).join(",\n")}\n]}\n`);

const COLS = ["richtig", "unsicher, richtiger dabei", "nicht erkannt", "falsch, gleiche Bewertung", "falsche Bewertung"];
const by = Object.fromEntries(pictures.map((p) => [p.n, p]));
const files = readdirSync(join(OUT, "runs")).sort().map((f) => json(join(OUT, "runs", f)));
const row = (label, list) => {
  const known = list.filter((a) => COLS.includes(a.error) && a.expected.length && !["still", "nur als Frage"].includes(a.error));
  const n = known.length || 1;
  return `| ${label} | ${known.length} | ${COLS.map((c) => { const k = known.filter((a) => a.error === c).length; return `${k} (${Math.round((1000 * k) / n) / 10} %)`; }).join(" | ")} |`;
};
const HEAD = `| | Bilder | ${COLS.join(" | ")} |\n|---|---|${COLS.map(() => "---").join("|")}|`;
const section = (title, pick) => `### ${title}\n\n${HEAD}\n${files.flatMap((f) => pick(f)).join("\n")}\n`;
const test = (f, mode, more = () => true) => f.answers.filter((a) => a.mode === mode && by[a.n]?.half === "test" && more(by[a.n]));
const extra = (f, mode) => {
  const l = test(f, mode).filter((a) => ["still", "nur als Frage", "falsch bewertet"].includes(a.error) || (!a.expected.length));
  const k = (e) => l.filter((a) => a.error === e).length;
  return `| ${f.run} | ${l.length} | ${k("still")} | ${k("nur als Frage")} | ${l.length - k("still") - k("nur als Frage")} |`;
};
const cells = {};
for (const p of pictures) (cells[p.group] ??= {})[p.shop ?? "?"] = ((cells[p.group] ?? {})[p.shop ?? "?"] ?? 0) + 1;
const SHOPS = ["migros", "coop", "aldi", "lidl", "denner", "?"];
const intro = existsSync(join(OUT, "about.md")) ? readFileSync(join(OUT, "about.md"), "utf8") : "";
writeFileSync(join(OUT, "README.md"), `# Messungen des Foto-Scanners

Von \`scripts/scan_report.mjs\` geschrieben, Einleitung in \`about.md\`.

${intro}
## Läufe im Vergleich, nur Bilder zum Messen

${["ohne Laden", "richtiger Laden", "falscher Laden"].map((m) => section(m, (f) => [row(f.run, test(f, m))])).join("\n")}
## Echte Handyfotos und Produktbilder getrennt, ohne Laden

${["Handyfoto im Laden", "Nutzerfoto", "Nutzerfoto, künstlich verschlechtert", "Produktbild"].map((k) => section(k, (f) => [row(f.run, test(f, "ohne Laden", (p) => p.kind === k))])).join("\n")}
## Bilder ohne richtige Antwort (Artikel fehlt in den Daten, Rückseite ohne Namen, Kassenzettel), ohne Laden

| | Bilder | richtig nicht erkannt | nur als Frage | falsch bewertet |
|---|---|---|---|---|
${files.map((f) => extra(f, "ohne Laden")).join("\n")}

## Bilder je Laden und Gruppe

| | ${SHOPS.join(" | ")} |
|---|${SHOPS.map(() => "---").join("|")}|
${Object.entries(cells).map(([g, c]) => `| ${g} | ${SHOPS.map((s) => c[s] ?? 0).join(" | ")} |`).join("\n")}
`);
