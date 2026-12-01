import type { Entry, LookupMatch, Source, Tier } from "./types";
import stsKompass from "../data/sources/sts-label-kompass.json";

const CURATED: Source[] = [stsKompass as unknown as Source].filter((s) => !s.aiGenerated);

let extraSources: Source[] = [];

export function registerExtraSource(s: Source): void {
  extraSources = extraSources.filter((x) => x.id !== s.id);
  extraSources.push(s);
}

export function unregisterExtraSource(id: string): void {
  extraSources = extraSources.filter((x) => x.id !== id);
}

export function loadSources(): Source[] {
  return [...CURATED, ...extraSources];
}

export function invalidateSourcesCache(): void {
  // No-op: filesystem cache was removed for edge runtime compatibility.
  // Extra-source registration is the explicit refresh mechanism.
}

export function allProductTypes(): Record<string, { de: string; en: string; sources: string[] }> {
  const out: Record<string, { de: string; en: string; sources: string[] }> = {};
  for (const src of loadSources()) {
    for (const [key, names] of Object.entries(src.productTypes)) {
      if (!out[key]) out[key] = { de: names.de, en: names.en, sources: [] };
      out[key].sources.push(src.id);
    }
  }
  return out;
}

export function allLabelsByProductType(): Record<string, Set<string>> {
  const out: Record<string, Set<string>> = {};
  for (const src of loadSources()) {
    for (const entry of src.entries) {
      if (!out[entry.productType]) out[entry.productType] = new Set();
      out[entry.productType].add(entry.label);
    }
  }
  return out;
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[()\-_,./]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function similarity(a: string, b: string): number {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  if (!na || !nb) return 0;
  // substring only on word boundaries: "freiland" must not match "kagfreiland"
  if (` ${na} `.includes(` ${nb} `) || ` ${nb} `.includes(` ${na} `)) {
    return Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
  }
  const ta = new Set(na.split(" "));
  const tb = new Set(nb.split(" "));
  const inter = [...ta].filter((t) => tb.has(t)).length;
  const uni = new Set([...ta, ...tb]).size;
  return inter / uni;
}

export function tierOf(source: Source, key: string): Tier {
  const t = source.scoreSystem.tiers.find((x) => x.key === key);
  if (!t) throw new Error(`Unknown tier ${key} in source ${source.id}`);
  return t;
}

/**
 * Best match first. Among equally good matches (e.g. "Prix Garantie" with a Swiss and an import variant)
 * the worse rating comes first (worse grade, then more missing points), so the scanner never shows
 * more welfare than the pack proves.
 */
export function sortMatches(matches: LookupMatch[]): LookupMatch[] {
  return [...matches].sort((a, b) => {
    const aiA = a.source.aiGenerated ? 1 : 0;
    const aiB = b.source.aiGenerated ? 1 : 0;
    if (aiA !== aiB) return aiA - aiB;
    if (Math.abs(a.matchScore - b.matchScore) > 0.001) return b.matchScore - a.matchScore;
    if (a.tier.rank !== b.tier.rank) return b.tier.rank - a.tier.rank;
    return (b.entry.metrics?.points ?? 0) - (a.entry.metrics?.points ?? 0);
  });
}

const STORE_WORDS = new Set(["coop", "migros", "aldi", "lidl", "denner"]);
/** Words that say nothing about the label on their own ("Bio", "Schweiz", "Freilandeier"). */
const GENERIC_WORDS = new Set([
  "bio", "schweiz", "suisse", "swiss", "ch", "eu", "import", "aus", "der", "region",
  "eier", "milch", "poulet", "rind", "schwein", "kalb", "fleisch", "beef", "angus",
  "freiland", "freilandeier", "freilandhaltung", "boden", "bodenhaltung", "weide", "vollmilch", "drink",
]);
/** Label names made only of generic words. */
const LABEL_PHRASES = ["bio suisse", "weide beef"];
/** Words that make a rating better. An entry with such words only matches if the pack shows all of them. */
const QUALIFIERS = new Set(["bio", "demeter", "knospe", "kagfreiland", "naturafarm", "natura", "silvestri", "qualite", "ip"]);
/** Naturaplan is Coop's organic line; the Knospe is Bio Suisse's label. */
const IMPLIES: Record<string, string[]> = { naturaplan: ["bio"], knospe: ["bio"] };

const words = (s: string) => normalize(s).split(" ").filter(Boolean);

function withImplied(ws: string[]): Set<string> {
  const c = new Set(ws);
  for (const w of ws) for (const x of IMPLIES[w] ?? []) c.add(x);
  if (c.has("bio") && c.has("suisse")) c.add("knospe"); // "Bio Suisse" is the Knospe
  return c;
}

function qualifiersOk(cand: string[], entryLabel: string): boolean {
  const c = withImplied(cand);
  return words(entryLabel).filter((w) => QUALIFIERS.has(w)).every((w) => c.has(w));
}

/** A candidate word matches an entry word exactly or as its start ("freiland" → "freilandhaltung"). */
const wordMatches = (w: string, t: string) => t === w || (w.length >= 5 && t.startsWith(w));

export function matchesIn(
  source: Source,
  productType: string,
  candidateLabels: string[],
): LookupMatch[] {
  const inScope = source.entries.filter((e: Entry) => e.productType === productType);
  if (inScope.length === 0) return [];
  const out: LookupMatch[] = [];
  const push = (entry: Entry, cand: string, score: number) =>
    out.push({ source, entry, tier: tierOf(source, entry.tier), matchedLabel: cand, matchScore: score });

  for (const cand of candidateLabels) {
    const cw = words(cand);
    if (!cw.length) continue;

    // 1. exact name
    const exact = inScope.find((e) => normalize(e.label) === cw.join(" "));
    if (exact) {
      push(exact, cand, 1);
      continue;
    }

    // Only generic words ("Eier Schweiz", "Bio") say nothing about the label.
    const distinctive = (ws: string[]) =>
      ws.some((w) => !GENERIC_WORDS.has(w) && !STORE_WORDS.has(w)) ||
      (ws.length >= 2 && ws.some((w) => STORE_WORDS.has(w))) || // retailer brand: "Migros Bio"
      LABEL_PHRASES.some((p) => ws.join(" ").includes(p));
    if (!distinctive(cw)) continue;

    // 2. every entry containing all words; equally plausible, the sort puts the worse rating first.
    // Store names are often printed next to the brand ("Coop Naturaplan"): second try without them.
    const withoutStore = cw.filter((w) => !STORE_WORDS.has(w));
    const tries = withoutStore.length && withoutStore.length < cw.length ? [cw, withoutStore] : [cw];
    let found = false;
    for (const ws of tries) {
      if (!distinctive(ws)) continue; // "Aldi Suisse" without the store is just "Suisse"
      const hits = inScope.filter((entry) => {
        if (!qualifiersOk(cw, entry.label)) return false;
        const tokens = words(entry.label);
        return ws.every((w) => tokens.some((t) => wordMatches(w, t)));
      });
      hits.forEach((entry) => push(entry, cand, 0.7));
      if (hits.length) {
        found = true;
        break;
      }
    }
    if (found) continue;

    // 3. fuzzy match as a last resort
    let best: { entry: Entry; score: number } | null = null;
    for (const entry of inScope) {
      if (!qualifiersOk(cw, entry.label)) continue;
      const sc = similarity(cand, entry.label);
      if (!best || sc > best.score) best = { entry, score: sc };
    }
    if (best && best.score >= 0.55) push(best.entry, cand, Math.min(best.score, 0.69));
  }
  return out;
}

const BASELINES = new Set(["CH-Gesetzgebung", "EU Gesetzgebung", "Weltweit ohne geprüfte Standards"].map(normalize));

export interface LookupInput {
  productType: string | null;
  candidateLabels: string[];
}

export function lookup({ productType, candidateLabels }: LookupInput): LookupMatch[] {
  if (!productType || candidateLabels.length === 0) return [];
  const all: LookupMatch[] = [];
  for (const src of loadSources()) {
    all.push(...matchesIn(src, productType, candidateLabels));
  }
  const seen = new Set<string>();
  const deduped = all.filter((m) => {
    const k = `${m.source.id}:${m.entry.productType}:${m.entry.label}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  // The baselines ("CH-Gesetzgebung" etc.) stand for packs without a label. If the pack also shows a
  // rated label, the baseline is not a second candidate for the same pack.
  // Only a sure match (exact name or all words, not fuzzy) replaces the baseline.
  const labelled = deduped.filter((m) => !BASELINES.has(normalize(m.entry.label)));
  const sure = labelled.some((m) => m.matchScore >= 0.7);
  return sortMatches(sure ? labelled : deduped);
}
