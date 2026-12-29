// Search of one store: groups, sorts (Brie, Pizza, Ramen ...) and products. Pure functions, no catalog import,
// so the client loads only the small index the store page passes in (see searchIndex() in lib/shop.ts).
import { CATEGORIES, norm, type Category, type Grade, type RatingKind, type Sort } from "./base";

export interface SearchItem {
  id: string;
  cat: string;
  /** page of its narrow kind, a place in `SearchIndex.pages` */ pg?: number;
  label: string;
  /** Normalised words of all recorded product names and sorts that are not in the label */
  t: string;
  k: RatingKind;
  g?: Grade | null;
  p?: number | null;
  /** farmed fish: both signs (`FishRules.code`) */ f?: string;
  /** the shop, only in an index over all shops */ s?: string;
}
export interface SearchIndex {
  /** Number of entries per category and per sort */
  cats: Record<string, number>;
  sorts: Record<string, number>;
  pages?: string[];
  /** In ranking order, best first */
  items: SearchItem[];
}
export interface SearchResult {
  cats: Category[];
  sorts: { sort: Sort; cat: Category; count: number }[];
  items: SearchItem[];
  /** The spelling that was searched instead, when the typed words matched nothing */
  corrected?: string;
}

const words = (s: string) => norm(s).split(" ").filter(Boolean);

/** A typed word fits a word of the text at its start, or inside it from 4 letters on («käse» in «Weichkäse»). */
const fits = (word: string, tok: string) => word.startsWith(tok) || (tok.length >= 4 && word.includes(tok));

/** Words that mean the same here, as `norm()` writes them: Swiss and German forms. */
const SAME = [["brustli", "brust"], ["gehacktes", "ghacktes", "ghackets", "hackfleisch"], ["cervelat", "cervelas"], ["rahm", "sahne"], ["crevetten", "garnelen", "shrimps"], ["poulet", "hahnchen"]];
const alike = (tok: string) => [tok, ...SAME.flatMap((g) => g.filter((w) => tok.includes(w)).flatMap((w) => g.filter((o) => o !== w).map((o) => tok.replace(w, o))))];
/** The query itself, and with one word said the other way */
const readings = (toks: string[]) => [toks, ...toks.flatMap((t, i) => alike(t).slice(1).map((a) => toks.map((x, j) => (i === j ? a : x))))];

/** Groups and sorts: the whole query in the name or a keyword, or one typed word that starts like one («prix garantie brie»). */
function matchesName(names: string[], toks: string[]): boolean {
  const q = toks.join(" ");
  return names.some((n) => {
    const ws = words(n);
    const whole = ws.join(" ");
    if (whole.startsWith(q) || ws.some((w) => w.startsWith(q)) || (q.length >= 4 && whole.includes(q))) return true;
    return toks.length > 1 && ws.length === 1 && toks.some((t) => t.length >= 3 && (t === ws[0] || (t.length >= 4 && ws[0].startsWith(t))));
  });
}

function run(index: SearchIndex, toks: string[]): SearchResult {
  const said = readings(toks), named = (names: string[]) => said.some((r) => matchesName(names, r));
  const cats = CATEGORIES.filter((c) => index.cats[c.id] && named([c.name, ...c.keywords]));
  const sorts = CATEGORIES.flatMap((cat) =>
    (cat.sorts ?? [])
      .filter((s) => index.sorts[s.id] && named([s.name, ...(s.keywords ?? [])]))
      .map((sort) => ({ sort, cat, count: index.sorts[sort.id] })),
  );
  const q = toks.join(" ");
  if (q.length < 2) return { cats, sorts, items: [] };
  const hits: { it: SearchItem; s: number }[] = [];
  for (const it of index.items) {
    const label = words(it.label);
    const ws = [...label, ...it.t.split(" ")];
    if (!toks.every((t) => alike(t).some((a) => ws.some((w) => fits(w, a))))) continue;
    // relevance: label has it as a whole word («ei» in «Bio Eier», not in «Einsiedler»), starts with it, contains it, only an example or the sort does
    const whole = toks.every((t) => alike(t).some((a) => label.some((w) => w.startsWith(a) && /^(e|n|s|en|er|ern)?$/.test(w.slice(a.length)))));
    const s = whole ? 0 : label.join(" ").startsWith(q) ? 1 : toks.every((t) => alike(t).some((a) => label.some((w) => fits(w, a)))) ? 2 : 3;
    hits.push({ it, s });
  }
  hits.sort((x, y) => x.s - y.s); // stable: the index is already in ranking order
  return { cats, sorts, items: hits.map((h) => h.it) };
}

const found = (r: SearchResult) => r.cats.length + r.sorts.length + r.items.length > 0;

/** Edit distance with swapped neighbours, cut off above max. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** The known word closest to a mistyped one, or the word itself when it is known. */
function correct(tok: string, vocab: Map<string, number>): string {
  if (tok.length < 4) return tok;
  for (const w of vocab.keys()) if (fits(w, tok)) return tok;
  const max = tok.length >= 9 ? 2 : 1;
  let best = tok, bestD = max + 1, bestN = 0;
  for (const [w, n] of vocab) {
    if (w.length < 4 || w[0] !== tok[0]) continue;
    // also compare with the start of a longer word: the query may still be unfinished
    // (not for short queries, there one letter makes another word: brie, brio|che)
    const d = Math.min(distance(tok, w, max), tok.length >= 6 && w.length > tok.length ? distance(tok, w.slice(0, tok.length), max) : max + 1);
    if (d <= max && (d < bestD || (d === bestD && n > bestN))) [best, bestD, bestN] = [w, d, n];
  }
  return best;
}

export function search(index: SearchIndex, query: string): SearchResult {
  const toks = words(query);
  if (!toks.length) return { cats: CATEGORIES.filter((c) => index.cats[c.id]), sorts: [], items: [] };
  const direct = run(index, toks);
  if (found(direct)) return direct;
  const vocab = new Map<string, number>();
  const add = (s: string) => words(s).forEach((w) => vocab.set(w, (vocab.get(w) ?? 0) + 1));
  for (const c of CATEGORIES) {
    if (!index.cats[c.id]) continue;
    [c.name, ...c.keywords].forEach(add);
    for (const s of c.sorts ?? []) if (index.sorts[s.id]) [s.name, ...(s.keywords ?? [])].forEach(add);
  }
  index.items.forEach((i) => add(`${i.label} ${i.t}`));
  const fixed = toks.map((t) => correct(t, vocab));
  if (fixed.join(" ") === toks.join(" ")) return direct;
  const r = run(index, fixed);
  return found(r) ? { ...r, corrected: fixed.join(" ") } : direct;
}

/**
 * Search over all shops, or only the chosen one. When that shop has nothing for the words as typed and others do,
 * `elsewhere` holds what they have: to be offered, not shown unasked. `here` may then still hold a similar spelling.
 */
export function searchIn(index: SearchIndex, shop: string | null, query: string): { here: SearchResult; elsewhere: SearchResult | null } {
  if (!shop) return { here: search(index, query), elsewhere: null };
  const own = { ...index, items: index.items.filter((i) => i.s === shop) };
  const here = search(own, query);
  if (here.items.length && !here.corrected) return { here, elsewhere: null };
  const all = search(index, query);
  if (all.corrected) {
    // a typo everywhere: the chosen shop's similar words first, also with the spelling the others know
    if (here.items.length) return { here, elsewhere: null };
    const again = search(own, all.corrected);
    if (again.items.length) return { here: { ...again, corrected: all.corrected }, elsewhere: null };
  }
  const items = all.items.filter((i) => i.s !== shop);
  return { here, elsewhere: items.length ? { ...all, items } : null };
}
