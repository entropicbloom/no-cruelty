// The ranking of one product group over all shops (/rangliste/<slug>). scripts/build_agent_docs.mjs writes the same as text.
import { CATEGORIES, GRADE_NAMES, MIN_INDEXED, STORES, getView, itemsOf, norm, ranking, standDate, welfareScore, type Category, type ShopItem } from "./shop";

/** «Käse» → kaese */
export const slugOf = (c: Category) =>
  norm(c.name.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue")).replaceAll(" ", "-");
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => slugOf(c) === slug);

/** Entries shown after the best ones; the rest is on the pages of the shops */
export const SHOWN = 40;

/** Rated entries of all shops, best first, and the best of each shop; undefined when there are too few for a ranking. */
export function overallView(categoryId: string) {
  const view = getView(categoryId);
  // a group that only collects entries of others («High Protein») is no kind of product
  if (!view || view.cat.collects) return undefined;
  const all = STORES.flatMap((s) => itemsOf(s.id, view));
  const r = ranking(all);
  if (r.main.length < MIN_INDEXED) return undefined;
  const perStore = STORES.map((store) => ({ store, best: ranking(itemsOf(store.id, view)).best })).filter((x) => x.best.length > 0);
  const stands = perStore.map((x) => standDate(x.store.id, categoryId)).sort();
  return { view, ...r, perStore, open: all.length - r.main.length, from: stands[0], to: stands[stands.length - 1] };
}
export type Overall = NonNullable<ReturnType<typeof overallView>>;
export const OVERALL = CATEGORIES.filter((c) => overallView(c.id));

/** «Naturafarm Kalb (Coop)», but «Migros Bio Poulet» */
export const named = (it: ShopItem) => {
  const store = STORES.find((s) => s.id === it.store)!.name;
  return it.label.includes(store) ? it.label : `${it.label} (${store})`;
};
/** «85 von 100, «Sehr gut» im STS-Label-Kompass»: the grade is only the product's own when the label itself is rated */
export function valueText(items: ShopItem[]): string {
  const it = items[0], min = it.kind === "floor" ? "mindestens " : "";
  if (it.points == null) return `${min}${it.aliScore} von 10 für die Vorgaben des Zertifikats (Aquatic Life Institute)`;
  const basis = items.every((i) => i.ratedAs === it.ratedAs && i.kind === it.kind) ? it.ratedAs : null;
  const own = items.every((i) => i.kind === "direct");
  const grade = it.grade && `«${GRADE_NAMES[it.grade]}» im STS-Label-Kompass`;
  return `${min}${welfareScore(it.points)} von 100${own && grade ? `, ${grade}` : basis ? `, bewertet nach ${basis}` : ""}`;
}
/** The answer in one sentence, for people, search engines and language models */
export function answer({ view, best }: Overall): string {
  const names = best.slice(0, best.length === 4 ? 4 : 3).map(named);
  const more = best.length - names.length;
  const list = more ? `${names.join(", ")} und ${more} weitere` : names.length > 1 ? `${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}` : names[0];
  return `${view.name}, ${STORES.length} Läden verglichen: Den höchsten Tierwohl-Wert ${best.length > 1 ? "haben" : "hat"} ${list}, ${best.length > 1 ? "je " : ""}${valueText(best)}.`;
}
export const dateText = (d: string) => new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
export const standText = ({ from, to }: Overall) => (from === to ? dateText(to) : `${dateText(from)} bis ${dateText(to)}, je nach Laden`);
/** «ein weiteres», «3 weitere» */
export const others = (n: number) => (n === 1 ? "ein weiteres" : `${n} weitere`);
