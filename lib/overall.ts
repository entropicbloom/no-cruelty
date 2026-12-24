// The ranking of one product group over all shops (/rangliste/<slug>).
// scripts/build_agent_docs.mjs writes the same as text; scripts/test_seo_output.mjs holds the two against each other.
import elsewhereJson from "../data/elsewhere.json";
import { CATEGORIES, GRADE_NAMES, MIN_INDEXED, STORES, getView, itemsOf, norm, ranking, standDate, welfareScore, type Category, type Grade, type ShopItem } from "./shop";

/** «Käse» → kaese */
export const slugOf = (c: Category) =>
  norm(c.name.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue")).replaceAll(" ", "-");
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => slugOf(c) === slug);

/** Entries shown at least; a tie is never cut, the rest is on the pages of the shops */
const SHOWN = 40;
/** Articles only some branches sell (regional Migros goods, known from Migipedia) */
export const isRegional = (i: ShopItem) => /^Aus der Region\b/.test(i.label) || (!!i.links?.length && i.links.every((l) => l.url.includes("//migipedia.migros.ch/")));
/** Farmed fish has no value: both rules prescribed, or in no order */
const both = (i: ShopItem) => i.fish?.code === "++";
const tied = (a: ShopItem, b: ShopItem) => a.points === b.points && both(a) === both(b) && (a.kind === "floor") === (b.kind === "floor");
export const listDe = (n: string[]) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]}`);

/** Rated entries of all shops on one scale, best first, and the best of each shop; in a group without values the farmed fish
 *  with its signs (`signs`), those with both rules prescribed first and as `best`; undefined when there are too few for a ranking. */
export function overallView(categoryId: string) {
  const view = getView(categoryId);
  // a group that only collects entries of others («High Protein») is no kind of product
  if (!view || view.cat.collects) return undefined;
  const all = STORES.flatMap((s) => itemsOf(s.id, view));
  const { sts, farmed } = ranking(all);
  const signs = !sts.length, ranked = signs ? farmed : sts;
  if (ranked.length < MIN_INDEXED) return undefined;
  // among equals: what every branch may have before what only a region has
  const main = ranked.map((it, i) => ({ it, i })).sort((a, b) => (tied(a.it, b.it) ? Number(isRegional(a.it)) - Number(isRegional(b.it)) : 0) || a.i - b.i).map((x) => x.it);
  const best = main.filter((i) => (signs ? both(i) : tied(i, main[0])));
  let shown = Math.min(main.length, Math.max(SHOWN, best.length));
  while (shown < main.length && tied(main[shown], main[shown - 1])) shown++;
  const stores = STORES.filter((s) => all.some((i) => i.store === s.id));
  const perStore = stores.map((store) => {
    const own = main.filter((i) => i.store === store.id);
    return { store, best: own.filter((i) => (signs ? both(i) : tied(i, own[0]))) };
  });
  const stands = stores.map((s) => standDate(s.id, categoryId)).sort();
  // farmed fish in a group rated by STS points has a list of its own
  const fish = signs ? 0 : farmed.length;
  return { view, signs, main, best, shown: main.slice(0, shown), stores, perStore, fish, open: all.length - main.length - fish, from: stands[0], to: stands[stands.length - 1] };
}
export type Overall = NonNullable<ReturnType<typeof overallView>>;
export const OVERALL = CATEGORIES.filter((c) => overallView(c.id));

/** «Naturafarm Kalb (Coop)», but «Migros Bio Poulet» */
export function named(it: ShopItem): string {
  const store = STORES.find((s) => s.id === it.store)!.name;
  const hint = [...(it.label.includes(store) ? [] : [store]), ...(isRegional(it) ? ["nur regional"] : [])];
  return hint.length ? `${it.label} (${hint.join(", ")})` : it.label;
}
const number = (it: ShopItem) => `${it.kind === "floor" ? "mindestens " : ""}${welfareScore(it.points!)} von 100`;
/** «85 von 100, «Sehr gut» im STS-Label-Kompass»: the grade is only the product's own when the label itself is rated */
export function valueText(items: ShopItem[]): string {
  const it = items[0];
  const basis = items.every((i) => i.ratedAs === it.ratedAs && i.kind === it.kind) ? it.ratedAs : null;
  const own = it.grade && items.every((i) => i.kind === "direct");
  return `${number(it)}${own ? `, «${GRADE_NAMES[it.grade!]}» im STS-Label-Kompass` : basis ? `, bewertet nach ${basis}` : ""}`;
}
/** Label or origin not clearly proven, as on the cards */
const unsure = (best: ShopItem[]) => (best.every((i) => i.confidence === "low") ? " (unsicher belegt)" : "");
/** The answer in one sentence, for people, search engines and language models. It names the shops, so that it stays true when quoted alone. */
export function answer({ view, best, stores, signs }: Overall): string {
  if (signs) return `${view.name} bei ${listDe(stores.map((s) => s.name))}: Einen Tierwohl-Wert gibt es nicht.${bothText(best)}`;
  const names = best.slice(0, best.length === 4 ? 4 : 3).map(named);
  const more = best.length - names.length;
  const list = more ? `${names.join(", ")} und ${more} weitere` : listDe(names);
  return `${view.name} bei ${listDe(stores.map((s) => s.name))}: Den höchsten Tierwohl-Wert ${best.length > 1 ? "haben" : "hat"} ${list}, ${best.length > 1 ? "je " : ""}${valueText(best)}${unsure(best)}.`;
}
/** « Betäubung und Höchstdichte im Label sind vorgeschrieben bei: A, B und 13 weiteren.» */
const bothText = (best: ShopItem[], n = 3) =>
  best.length ? ` Betäubung und Höchstdichte im Label sind vorgeschrieben bei: ${best.length > n ? `${best.slice(0, n).map(named).join(", ")} und ${best.length - n} weiteren` : listDe(best.map(named))}.` : "";
/** The same for a search result: short */
export function brief({ best, signs }: Overall): string {
  if (signs) return `Zuchtfisch: Wo sind die Betäubung und eine Höchstdichte vorgeschrieben?${bothText(best, 2)} Mit Quellen und Datum.`;
  const two = listDe(best.slice(0, 2).map(named));
  const list = best.length <= 2 && two.length < 90 ? two : `${named(best[0])}${best.length > 1 ? ` und ${others(best.length - 1)}` : ""}`;
  return `Höchster Tierwohl-Wert: ${list}, ${number(best[0])}${unsure(best)}. Rangliste mit Quellen und Datum.`;
}
/** «ein weiteres», «3 weitere» */
export const others = (n: number) => (n === 1 ? "ein weiteres" : `${n} weitere`);
const dateText = (d: string) => new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
export const standText = ({ from, to }: Overall) => (from === to ? dateText(to) : `${dateText(from)} bis ${dateText(to)}, je nach Laden`);

/** A label none of the five shops sells in this group, at least as good as their best (research/elsewhere.json) */
export interface Elsewhere {
  name: string;
  points: number;
  grade: Grade;
  better: boolean;
  /** below the best of the list, which has an earlier STS value: named, but not as better */ lower?: boolean;
  where: string | null;
  url: string | null;
  rating: string;
}
export const elsewhere = (categoryId: string) => (elsewhereJson as Record<string, Elsewhere[]>)[categoryId] ?? [];
export const elsewhereTitle = (list: Elsewhere[]) => `${list.some((e) => e.lower) ? "Heute mit hohem Wert" : list.every((e) => e.better) ? "Noch besser" : list.some((e) => e.better) ? "Mindestens so gut" : "Gleich gut"}, in diesen Läden nicht gefunden`;
