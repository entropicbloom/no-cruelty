// Writes a plain-text version of the app for AI agents and other programs into public/:
//   /llms.txt                 entry point: method, scales, index of all files
//   /quellen.md               method and sources in full
//   /<store>.md               all categories of a store with their rankings in short
//   /<store>/<category>.md    one ranking with every detail behind each entry
//   /<store>/<sort>.md        the same for one sort of a category (Brie, Pizza, Ramen ...)
//   /rangliste.md             the best of every group over all shops
//   /rangliste/<group>.md     one group over all shops, best first (as lib/overall.ts)
//   /daten/katalog.json       the complete generated catalog
//   /recherche/*              raw research files
// Runs before `next build` and `next dev` (package.json pre-scripts). Output is gitignored.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://tierwohlcheck.ch";
const REPO = "https://github.com/entropicbloom/no-cruelty";
const catalog = JSON.parse(readFileSync(join(root, "data/shop-catalog.json"), "utf8"));
const { stores, categories } = JSON.parse(readFileSync(join(root, "lib/taxonomy.json"), "utf8"));

const GRADE = { SEHR_GUT: "Sehr gut", GUT: "Gut", AUSREICHEND: "Ausreichend", UNBEFRIEDIGEND: "Unbefriedigend" };
const KIND = {
  direct: "Direkt: das Label auf der Packung ist von der Quelle selbst bewertet.",
  mapped:
    "Bewertet als: Eigenmarke, die die Quelle nicht einzeln bewertet. Gezeigt ist die Bewertung des zertifizierten Labels, das die Marke trägt (Zuordnung durch dieses Projekt, nicht durch den STS).",
  derived:
    "Abgeleitet: Bewertung des Rohstoffs übernommen (Milch für Milchprodukte, Fleisch der enthaltenen Tierart für Wurst, bei Mischungen die schlechteste Tierart, Eier für Teigwaren und Mayonnaise, bei Fertigprodukten, Asia-Gerichten, Babynahrung, Glace, Milchgetränken, Süssem und Gebäck die schlechteste Hauptzutat mit angegebener Herkunft; enthält ein Produkt Fleisch, zählt nur das Fleisch). Dieselbe Art haben auch Truthahn und Lamm, bewertet über den Standard, den sie erfüllen (STS-Punkte aus der Coop-Tierwohlmatrix 2023).",
  floor:
    "Mindestwert: das eigentliche Label ist nicht bewertet. Gezeigt ist der Wert, den die Herkunft mindestens garantiert (Schweizer oder EU-Gesetz, bei Schweizer Bio ohne Knospe RAUS, ausser bei Bio-Eigenmarken der Migros, deren Richtlinie Höfe nach Bio Suisse verlangt, oder ein Mindeststandard, den der Händler selbst angibt, z. B. Lidl für frisches Geflügel). Das tatsächliche Tierwohl kann besser sein, die Punkte sind eine Obergrenze.",
  estimate:
    "Geschätzt: die Herkunft oder Haltung des tierischen Rohstoffs ist nicht angegeben oder nicht bewertet. Angenommen ist die Vorgabe, die im Herstellungsland mindestens gilt (Schweizer Gesetz bei Milchprodukten aus der Schweiz, ausser etwas deutet auf importierte Milch hin, und bei Schweizer Fleisch ohne angegebene Tierart, EU-Gesetz für die EU, bei Schweizer Produkten mit möglicherweise importiertem Rohstoff und ohne Angabe, EU-Gesetz auch für Grossbritannien, das der STS nicht bewertet, sonst ausserhalb der EU der STS-Wert für Länder ohne geprüfte Standards, EU-Bio bei Bio-Produkten, die EU-Vorgabe für Freiland- oder Bodenhaltung bei Eiern mit angegebener Haltung ohne Land). Trutenfleisch ist gerechnet wie Poulet. Schweizer Freilandeier ohne bewertetes Label erhalten den STS-Wert für BTS und RAUS, den nächsten bewerteten Standard, der nicht mehr verlangt als angegeben. Der STS hat das Produkt nicht bewertet, die Zuordnung ist von uns, sie hat deshalb keine Stufe und ist nie die beste Wahl.",
  plant: "Ohne tierische Zutat: die Zutatenliste nennt nichts vom Tier, deshalb gibt es keinen Tierwohl-Wert. Woraus ein Aroma besteht, ist meist nicht angegeben.",
  fish: "Zuchtfisch: kein Tierwohl-Wert. Gezeigt ist, ob die Betäubung vorgeschrieben ist (Gesetz oder Label) und ob das Label eine feste Höchstdichte vorschreibt.",
  none: "Ohne Bewertung: für dieses Produkt gibt es keine Tierwohl-Bewertung der Labels.",
};
const CONFIDENCE = {
  high: "hoch (Label und Herkunft im Sortiment belegt)",
  medium: "mittel (teilweise belegt, Packung prüfen)",
  low: "tief (Label oder Herkunft nicht eindeutig belegt)",
};
const sourceById = Object.fromEntries(catalog.sources.map((s) => [s.id, s]));
const fmt = (d) => new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
const date = fmt(catalog.generated);
// as standDate() in lib/shop.ts
const standOf = (store, cat) => fmt(catalog.listings?.[store] ?? catalog.categoryStand?.[cat] ?? catalog.generated);
// Groups checked later than the catalog date, as in laterStands() in lib/shop.ts: «, für A, B sowie C am <Datum>»
const listDe = (n) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} sowie ${n.at(-1)}`);
const laterByDate = {};
for (const c of categories) {
  const d = catalog.categoryStand?.[c.id];
  if (d && d !== catalog.generated) (laterByDate[d] ??= []).push(c.name);
}
const laterList = Object.entries(laterByDate).sort(([a], [b]) => a.localeCompare(b));
const later = laterList.map(([d, n]) => `, für ${listDe(n)} am ${fmt(d)}`).join("");
const laterParen = laterList.length ? ` (${laterList.map(([d, n]) => `${listDe(n)}: ${fmt(d)}`).join("; ")})` : "";

// Same text as listingText() in lib/shop.ts
const names = (l) => l.map((s) => s.name).join(", ").replace(/, ([^,]*)$/, " und $1");
const read = stores.filter((s) => catalog.listings?.[s.id]);
const unread = stores.filter((s) => !catalog.listings?.[s.id]);
const listingText =
  `Bei ${names(read)} haben wir die Einträge am ${fmt(Object.values(catalog.listings ?? {}).sort().at(-1) ?? catalog.generated)} mit dem Online-Sortiment des Ladens verglichen. Was dort fehlt, zeigen wir nicht, ausser den regionalen Artikeln der Migros: Die stammen von Migipedia, weil das Online-Sortiment nur die einer Region zeigt. ` +
  `Wo wir es nicht sicher entscheiden konnten oder das Online-Sortiment eine Gruppe nur lückenhaft oder gar nicht führt, etwa Sandwiches, bleiben die Einträge stehen.` +
  (unread.length ? ` Für ${names(unread)} gibt es diesen Vergleich nicht.` : "");

// Same ordering as rank() in lib/shop.ts
const key = (i) =>
  i.kind === "none" ? 10_000 : isFish(i) ? (i.fish.code === "++" ? 1_000 : 1_001) : i.kind === "plant" ? 4_000 : i.kind === "estimate" ? 5_000 + i.points : i.points != null ? i.points - (i.kind === "floor" ? 0.5 : 0) : 9_000;
const rank = (items) => [...items].sort((a, b) => key(a) - key(b) || a.label.localeCompare(b.label, "de"));
const isPlant = (i) => i.kind === "plant";
const isEst = (i) => i.kind === "estimate";
const isSts = (i) => i.kind !== "none" && !isEst(i) && i.points != null;
const isFish = (i) => i.kind === "fish";
// Same words as FISH_QUESTIONS and SIGN_WORD in lib/base.ts
const SIGN = { "+": "ja", "-": "nein", "?": "wissen wir nicht" };
const signs = (i) => `Betäubung vorgeschrieben: ${SIGN[i.fish.code[0]]}, Höchstdichte im Label vorgeschrieben: ${SIGN[i.fish.code[1]]}`;

/** "derived" also covers turkey/lamb (standard from the Matrix 2023). */
function kindText(i) {
  if (i.kind === "derived" && i.sourceId === "coop-tierwohlmatrix-2023")
    return "Abgeleitet: gezeigt sind die STS-Punkte des Standards oder Rohstoffs unter «Bewertet als», aus der Coop-Tierwohlmatrix 2023, weil der aktuelle Label-Kompass diesen Standard oder diese Tierart nicht bewertet.";
  if (i.sourceId === "essen-mit-herz-2026")
    return (i.kind === "floor" ? "Mindestwert: " : "") + "Frühere Bewertung: gezeigt sind die STS-Punkte vom Mai 2026 (Essen mit Herz) für das Label unter «Bewertet als», weil der aktuelle Label-Kompass es nicht bewertet.";
  return KIND[i.kind];
}

function score(i) {
  if (isEst(i)) return `Tierwohl-Wert ${i.assigned ? "von uns zugeordnet" : "geschätzt"} ${Math.round(100 * (1 - i.points / catalog.pointsMax))} von 100 (${i.points} fehlende STS-Punkte, ${i.assigned ? "Wert des STS für" : "angenommen"}: ${i.ratedAs})`;
  if (isSts(i)) {
    const g = i.grade ? `, Stufe ${i.kind === "floor" ? "mindestens " : ""}${GRADE[i.grade]}` : ", ohne Stufe (ältere STS-Punkte)";
    const ws = Math.round(100 * (1 - i.points / catalog.pointsMax));
    return `Tierwohl-Wert ${i.kind === "floor" ? "mindestens " : ""}${ws} von 100 (${i.kind === "floor" ? "höchstens " : ""}${i.points} fehlende STS-Punkte)${g}`;
  }
  if (isFish(i)) return signs(i);
  if (i.fairFish) return `${i.fairFish.score} von 10 Punkten bei fair-fish für Fischart und Fangmethode, mit bester Praxis ${i.fairFish.best} (eigene Skala)`;
  return isPlant(i) ? "keine, laut Zutatenliste ohne tierische Zutat" : "keine Bewertung";
}

function itemMd(i, place) {
  const src = i.sourceId ? sourceById[i.sourceId] : null;
  const lines = [`### ${place ? `${place}. ` : ""}${i.label}`, ""];
  const add = (k, v) => v && lines.push(`- ${k}: ${v}`);
  add("Bewertung", score(i));
  add("Art der Bewertung", kindText(i));
  if (i.fish) {
    const rule = (parts) => parts.map((p) => `${p.text}${p.url ? ` Quelle: ${p.url}` : ""}`).join(" ");
    add("Betäubung", rule(i.fish.stunning));
    add("Höchstdichte", rule(i.fish.density));
    if (i.fish.others) add("Betäubung vorgeschrieben und Höchstdichte im Label, gleicher Fisch im gleichen Laden", i.fish.others.items.map((o) => o.name).join(", "));
    if (i.aliScore != null) add("Aquatic Life Institute", `${i.aliScore} von 10 Punkten für ${i.ratedAs}${i.ratedAs === "ASC" ? ", nach dem neuen Standard, der erst ab Mai 2028 für alle Betriebe gilt" : ""}. ${i.sourceUrl}`);
  }
  if (!isFish(i)) add("Bewertet als", i.ratedAs);
  if (src && !isFish(i)) add("Quelle der Bewertung", `${src.name} (${src.publisher}), ${i.sourceUrl ?? src.url}`);
  add("Zuordnung", i.basis && `${i.basis}${i.basisUrl ? ` Beleg: ${i.basisUrl}` : ""}`);
  add("Herkunft", i.origin);
  add("Fangmethode", i.catch);
  add("Quelle zur Fangmethode", i.catchUrl);
  add("Beispielprodukte", i.examples);
  add("Weitere Produktnamen", i.search?.replaceAll(" | ", ", "));
  add("Hinweis", i.note);
  add("Sicherheit der Sortimentsangabe", CONFIDENCE[i.confidence]);
  // regional Migros articles are linked to Migipedia, the listing of migros.ch shows one region only
  const [regional, listed] = [true, false].map((r) => (i.links ?? []).filter((l) => l.url.includes("//migipedia.migros.ch/") === r).map((l) => `[${l.name}](${l.url})`).join(", "));
  add("Im Online-Sortiment des Ladens", listed);
  add("Regional, nur in einem Teil der Filialen, laut Migipedia", regional);
  if (i.evidence?.length) lines.push(`- ${i.links?.length ? "Belege" : "Im Sortiment laut"}: ${i.evidence.join(", ")}`);
  lines.push(`- Eintrag in der App: ${SITE}/${i.store}/${i.category}#${i.id}`);
  return lines.join("\n");
}

/** Places with ties: equal sort key, equal place. */
function places(list) {
  let prev = null, place = 0;
  return list.map((i, n) => {
    if (key(i) !== prev) place = n + 1;
    prev = key(i);
    return [i, place];
  });
}

function table(list, ranked = true) {
  const rows = places(list).map(([i, p]) => `| ${ranked ? p : ""} | ${i.label} | ${score(i)} | ${i.kind} |`);
  return ["| Rang | Label | Bewertung | Art |", "|---|---|---|---|", ...rows].join("\n");
}

const COMPARE = `So vergleichst du zwei Einträge:
- Die App zeigt einen Tierwohl-Wert von 0 bis 100, mehr ist besser: 100 × (1 − STS-Punkte / ${catalog.pointsMax}). Er ist nur eine Umrechnung der STS-Punkte und ändert die Reihenfolge nicht.
- STS-Punkte zählen, was einem Label bis zur Bestwertung des Schweizer Tierschutz STS fehlt. Weniger Punkte sind besser, 0 ist die Bestwertung, 54 der höchste vergebene Wert. Zum Einordnen: das Schweizer Gesetz liegt je nach Tierart bei 35 bis 42 Punkten, das EU-Gesetz bei 45 bis 51, Produkte ohne geprüfte Standards weltweit bei 51 bis 54.
- Bei der Art «floor» (Mindestwert) sind die STS-Punkte eine Obergrenze und der Tierwohl-Wert eine Untergrenze: das Produkt ist mindestens so gut, vielleicht besser. Bei gleichen Punkten steht ein Mindestwert deshalb vor einer festen Bewertung.
- Bei der Art «estimate» (geschätzt) ist die Herkunft oder Haltung nicht angegeben oder nicht bewertet. Der Wert stammt vom STS, die Zuordnung von uns. Die Annahme steht bei jedem Eintrag, meist ist es das EU-Gesetz. Solche Werte stehen in einer eigenen Liste und taugen nur für einen groben Vergleich.
- Einträge «ohne Stufe» haben ältere STS-Punkte: aus der Coop-Tierwohlmatrix 2023 oder von Essen mit Herz, Stand Mai 2026. Der STS hat seine Methode seither teils angepasst, der Vergleich mit aktuellen Label-Kompass-Punkten ist nur ungefähr.
- Zuchtfisch hat keinen Tierwohl-Wert. Bei Einträgen, deren Fisch ganz aus der Zucht stammt, steht, ob die Betäubung vorgeschrieben ist und ob das Label eine feste Höchstdichte vorschreibt. Das sind Vorschriften, ob ein Betrieb sie einhält, wissen wir nicht. Aus den zwei Angaben folgt keine Note. Die Punkte des Aquatic Life Institute (0 bis 10) bewerten, was ein Zertifikat vorschreibt, und stehen nur beim Eintrag. fair-fish bewertet, wie gut eine Tierart in der Zucht überhaupt leben kann (Lachs und Forelle 0 bis 1 von 10), das ist eine andere Frage.
- Wildfang hat keinen Tierwohl-Wert. Wo fair-fish die Fischart mit der angegebenen Fangmethode geprüft hat, steht dessen Punktzahl (0 bis 10) beim Eintrag, sie ist mit den anderen Skalen nicht vergleichbar. MSC bewertet Bestände und Fischerei, nicht das Tierwohl.
- Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Die Gründe für einen Punktunterschied (Auslauf, Platz, Transport, Schlachtung usw.) stehen auf der Seite des Labels im STS-Label-Kompass, verlinkt bei «Quelle der Bewertung».`;

const out = join(root, "public");
for (const s of stores) rmSync(join(out, s.id), { recursive: true, force: true });
for (const d of ["daten", "recherche", "rangliste"]) rmSync(join(out, d), { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const write = (rel, text) => {
  mkdirSync(dirname(join(out, rel)), { recursive: true });
  writeFileSync(join(out, rel), text.trimEnd() + "\n");
};

const index = [];
const split = (items) => ({ sts: items.filter(isSts), fish: items.filter(isFish), plant: items.filter(isPlant), est: items.filter(isEst), rest: items.filter((i) => !isSts(i) && !isFish(i) && !isPlant(i) && !isEst(i)) });

/** One ranking file: a category, or one of its sorts (x). Returns the ranked items. */
function writeRanking(s, c, x, list, sorts) {
  const items = rank(list);
  const { sts, fish, plant, est, rest } = split(items);
  const rel = `${s.id}/${x.id}.md`;
  index.push({ s, c, x, rel, n: items.length });
  const note = catalog.categoryNotes[c.id];
  const parts = [
    `# ${x.name} bei ${s.name}: Labels nach Tierwohl`,
    "",
    `${items.length} Labels und Marken. Sortiment Stand ${standOf(s.id, c.id)}, kann je nach Filiale abweichen. Webseite: ${SITE}/${s.id}/${x.id}. Methode und alle Quellen: ${SITE}/quellen.md`,
  ];
  if (x !== c) parts.push("", `Teil der Produktgruppe ${c.name}: ${SITE}/${s.id}/${c.id}.md`);
  if (sorts.length) parts.push("", `Eigene Ranglisten für: ${sorts.map(([y]) => `[${y.name}](${SITE}/${s.id}/${y.id}.md)`).join(", ")}`);
  if (note) parts.push("", `Hinweis zur Produktgruppe: ${note}`);
  parts.push("", COMPARE);
  if (!items.length) parts.push("", `Für diese Produktgruppe sind bei ${s.name} keine Labels erfasst.`);
  const section = (title, xs, ranked) => {
    if (!xs.length) return;
    parts.push("", `## ${title}`, "", table(xs, ranked), "");
    for (const [i, p] of places(xs)) parts.push(itemMd(i, ranked ? p : null), "");
  };
  section("Rangliste nach STS-Punkten", sts, true);
  section("Zuchtfisch: was für die Zucht vorgeschrieben ist", fish, false);
  section("Laut Zutatenliste ohne tierische Zutat", plant, false);
  section("Von uns zugeordnet, nicht vom STS bewertet", est, true);
  section("Ohne Tierwohl-Bewertung", rest, false);
  write(rel, parts.join("\n"));
  return items;
}

/** Sorts of other categories linked from this one, as relatedSorts() in lib/shop.ts */
const related = (s, c) =>
  categories.flatMap((o) => (o === c ? [] : (o.sorts ?? []).filter((x) => x.alsoIn?.includes(c.id)))).filter((x) => catalog.items.some((i) => i.store === s.id && i.sorts?.includes(x.id))).map((x) => [x]);

for (const s of stores) {
  const storeParts = [
    `# Tierwohl-Rangliste bei ${s.name}`,
    "",
    `Alle Produktgruppen mit tierischen Produkten bei ${s.name}, Labels und Marken nach Tierwohl sortiert. Sortiment Stand ${read.includes(s) ? standOf(s.id) : date + laterParen}. Details pro Gruppe in der verlinkten Datei. Methode: ${SITE}/quellen.md`,
  ];
  for (const c of categories) {
    const ofStore = catalog.items.filter((i) => i.store === s.id);
    const sorts = (c.sorts ?? []).map((x) => [x, ofStore.filter((i) => i.sorts?.includes(x.id))]).filter(([, list]) => list.length);
    const items = writeRanking(s, c, c, ofStore.filter((i) => i.category === c.id || (c.collects && c.sorts.some((x) => i.sorts?.includes(x.id)))), [...sorts, ...related(s, c)]);
    for (const [x, list] of sorts) writeRanking(s, c, x, list, []);
    if (items.length) {
      const { sts, fish, plant, est, rest } = split(items);
      storeParts.push("", `## ${c.name}`, "", `Details: ${SITE}/${s.id}/${c.id}.md`);
      if (sorts.length) storeParts.push("", `Einzelne Sorten: ${sorts.map(([x, l]) => `[${x.name}](${SITE}/${s.id}/${x.id}.md) (${l.length})`).join(", ")}`);
      if (sts.length) storeParts.push("", "Nach STS-Punkten:", "", table(sts));
      if (fish.length) storeParts.push("", "Zuchtfisch, was für die Zucht vorgeschrieben ist (kein Tierwohl-Wert):", "", table(fish, false));
      if (plant.length) storeParts.push("", "Laut Zutatenliste ohne tierische Zutat:", "", table(plant, false));
      if (est.length) storeParts.push("", "Von uns zugeordnet, nicht vom STS bewertet:", "", table(est));
      if (rest.length) storeParts.push("", "Ohne Tierwohl-Bewertung:", "", table(rest, false));
    }
  }
  write(`${s.id}.md`, storeParts.join("\n"));
}

// One product group over all shops, as lib/overall.ts: rated entries only, best first
const slugOf = (c) =>
  c.name.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const storeName = (i) => stores.find((s) => s.id === i.store).name;
const isRegional = (i) => /^Aus der Region\b/.test(i.label) || (!!i.links?.length && i.links.every((l) => l.url.includes("//migipedia.migros.ch/")));
const tied = (a, b) => key(a) === key(b);
const listUnd = (n) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} und ${n.at(-1)}`);
const named = (i) => {
  const hint = [...(i.label.includes(storeName(i)) ? [] : [storeName(i)]), ...(isRegional(i) ? ["nur regional"] : [])];
  return hint.length ? `${i.label} (${hint.join(", ")})` : i.label;
};
const number = (i) => `${i.kind === "floor" ? "mindestens " : ""}${Math.round(100 * (1 - i.points / catalog.pointsMax))} von 100`;
const value = (items) => {
  const i = items[0];
  const basis = items.every((x) => x.ratedAs === i.ratedAs && x.kind === i.kind) ? i.ratedAs : null;
  const own = i.grade && items.every((x) => x.kind === "direct");
  return `${number(i)}${own ? `, «${GRADE[i.grade]}» im STS-Label-Kompass` : basis ? `, bewertet nach ${basis}` : ""}`;
};
const hints = (i) => [isRegional(i) && "nur in einem Teil der Filialen", i.confidence === "low" && "unsicher belegt", i.kind === "floor" && "Mindestwert"].filter(Boolean).join(", ");
const overall = [];
const elsewhere = JSON.parse(readFileSync(join(root, "data/elsewhere.json"), "utf8"));
const elsewhereDate = fmt(JSON.parse(readFileSync(join(root, "research/elsewhere.json"), "utf8")).labels[0].checked);
/** Labels none of the five shops sells in this group, as on the page (lib/overall.ts) */
const outside = (id) => {
  const list = elsewhere[id];
  if (!list) return [];
  const title = `${list.some((e) => e.lower) ? "Heute mit hohem Wert" : list.every((e) => e.better) ? "Noch besser" : list.some((e) => e.better) ? "Mindestens so gut" : "Gleich gut"}, in diesen Läden nicht gefunden`;
  return ["", `## ${title}`, "", ...list.map((e) => `- ${e.name}: ${Math.round(100 * (1 - e.points / catalog.pointsMax))} von 100, «${GRADE[e.grade]}» im STS-Label-Kompass (${e.rating}). ${e.url ? `Verkaufsstellen des Labels (${e.where}): ${e.url}, gelesen am ${elsewhereDate}. Ob es dort gerade Produkte dieser Gruppe gibt, haben wir nicht geprüft.` : "Verkaufsstellen haben wir nicht gefunden."}`)];
};
for (const c of categories) {
  if (c.collects) continue;
  const all = catalog.items.filter((i) => i.category === c.id);
  const { sts, fish: farmed } = split(rank(all));
  // a group without values: the farmed fish with its signs, as in lib/overall.ts
  const signed = !sts.length, scale = signed ? farmed : sts;
  if (scale.length < 3) continue;
  // among equals: what every branch may have before what only a region has
  const main = scale.map((it, i) => ({ it, i })).sort((a, b) => (tied(a.it, b.it) ? Number(isRegional(a.it)) - Number(isRegional(b.it)) : 0) || a.i - b.i).map((x) => x.it);
  const best = main.filter((i) => (signed ? i.fish.code === "++" : tied(i, main[0])));
  const here = stores.filter((s) => all.some((i) => i.store === s.id));
  const names = best.slice(0, best.length === 4 ? 4 : 3).map(named);
  const more = best.length - names.length;
  const list = more ? `${names.join(", ")} und ${more} weitere` : listUnd(names);
  const unsure = best.every((i) => i.confidence === "low") ? " (unsicher belegt)" : "";
  const both = best.length ? ` Betäubung und Höchstdichte im Label sind vorgeschrieben bei: ${best.length > 3 ? `${best.slice(0, 3).map(named).join(", ")} und ${best.length - 3} weiteren` : listUnd(best.map(named))}.` : "";
  const sentence = signed ? `${c.name} bei ${listUnd(here.map((s) => s.name))}: Einen Tierwohl-Wert gibt es nicht.${both}` : `${c.name} bei ${listUnd(here.map((s) => s.name))}: Den höchsten Tierwohl-Wert ${best.length > 1 ? "haben" : "hat"} ${list}, ${best.length > 1 ? "je " : ""}${value(best)}${unsure}.`;
  const slug = slugOf(c);
  overall.push({ c, slug, sentence });
  const cell = (t) => String(t ?? "").replaceAll("|", "/");
  const fish = signed ? 0 : farmed.length, open = all.length - main.length - fish;
  const left = [fish && `${fish} mit Zuchtfisch (eigene Liste)`, open && `${open} ${signed ? "ohne diese Zeichen, vor allem Wildfang" : "geschätzte oder nicht bewertete"}`].filter(Boolean);
  const parts = [
    `# ${c.name}${signed ? "" : " nach Tierwohl"}: ${here.length} Läden im Vergleich`,
    "",
    sentence,
    "",
    `${main.length} ${signed ? "Einträge mit Zuchtfisch, zuerst die mit beidem, die übrigen ohne Reihenfolge" : "bewertete Labels und Marken, das Beste zuoberst"}.${left.length ? ` Nicht in dieser Liste, nur in denen der Läden: ${listUnd(left)}.` : ""} Webseite: ${SITE}/rangliste/${slug}. Methode und alle Quellen: ${SITE}/quellen.md`,
    "",
    signed ? "## Beides vorgeschrieben, nach Laden" : "## Das Beste in jedem Laden",
    "",
    `| Laden | Label | ${signed ? "Vorgeschrieben" : "Tierwohl-Wert"} | Sortiment Stand | Alle Einträge |`,
    "|---|---|---|---|---|",
    ...here.map((s) => {
      const own = main.filter((i) => i.store === s.id), top = own.filter((i) => (signed ? i.fish.code === "++" : tied(i, own[0])));
      const what = top.length ? `${top.slice(0, 3).map((i) => cell(i.label)).join("; ")}${top.length > 3 ? ` und ${top.length === 4 ? "ein weiteres" : `${top.length - 3} weitere`}` : ""} | ${signed ? "beides" : number(top[0])}` : `${signed ? "keiner mit beidem" : "kein bewerteter Eintrag"} | `;
      return `| ${s.name} | ${what} | ${standOf(s.id, c.id)} | ${SITE}/${s.id}/${c.id}.md |`;
    }),
    ...outside(c.id),
    "",
    signed ? "## Zuchtfisch: was für die Zucht vorgeschrieben ist" : "## Rangliste",
    "",
    ...(signed ? ["| Laden | Label | Betäubung vorgeschrieben | Höchstdichte im Label vorgeschrieben | Hinweis | Eintrag |", "|---|---|---|---|---|---|"] : ["| Rang | Laden | Label | Tierwohl-Wert | Bewertet als | Quelle der Bewertung | Hinweis | Eintrag |", "|---|---|---|---|---|---|---|---|"]),
    ...places(main).map(([i, p]) => {
      if (signed) return `| ${storeName(i)} | ${cell(i.label)} | ${SIGN[i.fish.code[0]]} | ${SIGN[i.fish.code[1]]} | ${hints(i)} | ${SITE}/${i.store}/${c.id}#${i.id} |`;
      const src = i.sourceId ? sourceById[i.sourceId] : null;
      return `| ${p} | ${storeName(i)} | ${cell(i.label)} | ${number(i)} | ${cell(i.ratedAs ?? i.label)} | ${src ? `[${cell(src.name)}](${i.sourceUrl ?? src.url})` : ""} | ${hints(i)} | ${SITE}/${i.store}/${c.id}#${i.id} |`;
    }),
  ];
  if (catalog.categoryNotes[c.id]) parts.push("", `Hinweis zur Produktgruppe: ${catalog.categoryNotes[c.id]}`);
  parts.push("", COMPARE);
  write(`rangliste/${slug}.md`, parts.join("\n"));
}
write(
  "rangliste.md",
  `# Tierwohl: das Beste pro Produktgruppe bei Migros, Coop, Aldi, Lidl und Denner

${overall.map((o) => `- ${o.sentence} [Ganze Rangliste](${SITE}/rangliste/${o.slug}.md)`).join("\n")}

${COMPARE}`,
);

const sourcesMd = catalog.sources.map((s) => `- ${s.name}, ${s.publisher}${s.year ? `, ${s.year}` : ""}: ${s.url}\n  Skala: ${s.scale}`).join("\n");

const gears = Object.values(JSON.parse(readFileSync(join(root, "research/fish-gear.json"), "utf8")).gears).filter((g) => g.text);
const FISH = `## Fangmethoden bei Wildfang

Wildfang hat keinen Tierwohl-Wert. Wo Packung, Hersteller oder Migipedia die Fangmethode nennen, steht sie beim Eintrag, mit einem Satz dazu, was sie für die Fische bedeutet. Die Sätze beschreiben die Methode allgemein, nicht den Fang des einzelnen Produkts, und sind keine Rangliste. Belege pro Produkt: ${SITE}/recherche/fish-facts-2026-12-24.json

${gears.map((g) => `- ${g.name}: ${g.text}\n${g.sources.map((q) => `  Quelle: ${q.title}, ${q.url}, gelesen am ${fmt(q.checked)}: «${q.quote}»`).join("\n")}\n  Was die Quelle nicht sagt: ${g.notSaid}`).join("\n")}`;

const METHOD = `## Was bewertet wird

Die Ranglisten vergleichen die Vorgaben der Labels: Auslauf, Platz, Transport, Schlachtung und mehr. Sie sagen nichts über einzelne Betriebe oder ein bestimmtes Produkt aus. Hauptquelle ist der STS-Label-Kompass des Schweizer Tierschutz STS (Nachfolger von «Essen mit Herz»). Er bewertet Rind, Kalb, Schwein, Poulet, Eier und Milch in vier Stufen (Sehr gut, Gut, Ausreichend, Unbefriedigend) und zählt die Punkte, die einem Label bis zur Bestwertung fehlen. Weniger Punkte sind besser.

## Wie Produkte zu einer Bewertung kommen

Jeder Eintrag hat eine Art der Bewertung (Feld \`kind\` in katalog.json):
${Object.entries(KIND).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

Ältere STS-Punkte: Manche Standards bewertet der aktuelle Label-Kompass nicht, etwa EU-Bio, BTS-Poulet, Truthahn oder Lamm. Dafür gelten die STS-Punkte, die Coop 2023 in seiner Tierwohlmatrix veröffentlicht hat. Sie haben keine Stufe und sind mit «STS 2023» markiert. Labels wie Retour aux Sources, Optigal oder Coop Freiland hat der STS bis Mai 2026 auf der Seite Essen mit Herz bewertet, der Label-Kompass führt sie nicht mehr. Dort gilt diese letzte Bewertung, markiert mit «STS 2026 (frühere Bewertung)», ebenfalls ohne Stufe.

Stufen: Eine Stufe wird nur genannt, wenn der Label-Kompass sie selbst vergibt. Der STS veröffentlicht keine Punktgrenzen der Stufen. Aus den bewerteten Labels abgeleitet liegen sie ungefähr bei: Sehr gut bis ${catalog.gradeThresholds[0].maxPoints}, Gut bis ${catalog.gradeThresholds[1].maxPoints}, Ausreichend bis ${catalog.gradeThresholds[2].maxPoints}, Unbefriedigend darüber (Maximum ${catalog.pointsMax}).

${COMPARE}`;

write(
  "quellen.md",
  `# Tierwohl-Check: Quellen und Methode

${METHOD}

${FISH}

## Quellen der Bewertungen

${sourcesMd}

## Sortiment

Welche Labels ein Laden führt, wurde am ${date} aus Online-Shops, Produktseiten und Berichten der Händler erhoben${later}. Jeder Eintrag nennt seine Belege. Das Angebot wechselt und unterscheidet sich zwischen Filialen.

${listingText}

## Fotos

Die Packungsfotos der Website und die Namen zu weiteren Strichcodes (/strichcodes/) stammen von Open Food Facts (https://ch.openfoodfacts.org/). Daten: Open Database License (https://opendatacommons.org/licenses/odbl/1-0/). Fotos: Lizenz CC BY-SA 3.0, verkleinert und wo nötig gedreht oder zugeschnitten; die kleinen Fassungen stehen unter derselben Lizenz.

Unabhängiges Projekt ohne Verbindung zu Migros, Coop, Aldi, Lidl, Denner, dem STS oder einem Label. Labels, die wir in diesen Läden nicht gefunden haben, nennen wir allein nach ihrer Bewertung, ohne Bezahlung. Quellcode, Build-Skripte und alle Korrekturen: ${REPO}`,
);

// Raw data and research
mkdirSync(join(out, "daten"), { recursive: true });
cpSync(join(root, "data/shop-catalog.json"), join(out, "daten/katalog.json"));
// for the repository only: dates of access, and the input of the photo scanner
const INTERNAL = new Set(["sources.json", "article-eans.json", "other-articles.json", "pack-codes.json", "off-weighed.json", "off-fixed.json", "off-open-2026-12-29.json"]);
const research = readdirSync(join(root, "research")).filter((f) => /\.(md|json)$/.test(f) && !INTERNAL.has(f))
  .sort();
for (const f of research) cpSync(join(root, "research", f), join(out, "recherche", f));

write(
  "llms.txt",
  `# Tierwohl-Check (früher «Tierwohl im Laden»)

> Schweizer Web-App: Labels und Marken tierischer Produkte bei Migros, Coop, Aldi, Lidl und Denner, nach Tierwohl sortiert. Bewertungen vom Schweizer Tierschutz STS (STS-Label-Kompass, ältere STS-Punkte aus der Coop-Tierwohlmatrix 2023 und von Essen mit Herz 2026). Bei Zuchtfisch steht, ob Betäubung und Höchstdichte vorgeschrieben sind. Alle Texte auf Deutsch. Sortiment Stand ${date}${laterParen}.

Diese Dateien sind für KI-Agenten und andere Programme gedacht. Jede Rangliste gibt es als Markdown mit allen Details: Punkte, Stufe, wie die Bewertung zustande kam, Zuordnung mit Beleg, Hinweise und die Quellen fürs Sortiment. Damit lässt sich beantworten, warum ein Produkt vor einem anderen steht.

${COMPARE}

## Ranglisten über alle Läden

Für Fragen wie «Welches Poulet bei Migros, Coop, Aldi, Lidl oder Denner hat am meisten Tierwohl?». Kurzfassung aller Gruppen: ${SITE}/rangliste.md

${overall.map((o) => `- [${o.c.name}, alle Läden](${SITE}/rangliste/${o.slug}.md): ${o.sentence}`).join("\n")}

## Methode und Daten

- [Quellen und Methode](${SITE}/quellen.md): Bewertungsarten, Skalen, alle Quellen
- [Katalog als JSON](${SITE}/daten/katalog.json): alle ${catalog.items.length} Einträge mit allen Feldern; Feldbeschreibung in ${REPO}/blob/main/lib/shop.ts
- [Quellcode und Korrekturen](${REPO}): Build-Skript scripts/build_shop_catalog.py, Korrekturen nach Prüfung in scripts/corrections.py

## Läden

${stores.map((s) => `- [${s.name}](${SITE}/${s.id}.md): alle Produktgruppen in Kurzform`).join("\n")}

## Ranglisten pro Laden und Produktgruppe

${index
  .filter((x) => x.n && x.x === x.c)
  .map((x) => `- [${x.c.name} bei ${x.s.name}](${SITE}/${x.rel}): ${x.n} Labels und Marken`)
  .join("\n")}

## Ranglisten pro Sorte

Für einzelne Sorten wie Brie, Salami, Pizza oder Ramen gibt es eigene Dateien unter ${SITE}/<Laden>/<Sorte>.md. Sie sind in der Datei des Ladens und der Produktgruppe verlinkt. Alle Sorten: ${[...new Map(index.filter((x) => x.x !== x.c).map((x) => [x.x.id, x.x.name]))].map(([id, name]) => `${name} (${id})`).join(", ")}.

## Optional

Rohrecherche, teilweise auf Englisch. Einzelne Aussagen sind durch spätere Prüfungen überholt; massgeblich ist katalog.json.

${research.map((f) => `- [${f}](${SITE}/recherche/${f})`).join("\n")}`,
);

console.log(`agent docs: ${index.length} rankings, ${overall.length} over all shops, ${research.length} research files`);
