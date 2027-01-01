import type { Metadata } from "next";
import {
  bestTitle,
  FISH_QUESTIONS,
  GRADE_NAMES,
  SIGN_WORD,
  catalog,
  welfareScore,
  type ShopItem,
  type Answer,
} from "./shop";

export const SITE = "https://tierwohlcheck.ch";
export const SITE_NAME = "Tierwohl-Check";
/** The name until 2026-12-24, still searched for: kept in the title and description of the start page */
export const OLD_NAME = "Tierwohl im Laden";

/** Link preview image (public/og-image.png). Set on every page: a page's openGraph replaces the layout's. */
export const OG_IMAGE = {
  url: "/og-image.png?v=3",
  width: 1200,
  height: 630,
  alt: "Tierwohl-Check: Kuh, Schwein, Huhn und Schaf als Zeichnungen, darunter der Name der Seite und die Frage, was im Regal für die Tiere am besten ist.",
};

/**
 * Metadata of one page: title, description, canonical URL and the link preview.
 * A page's openGraph replaces the layout's as a whole, so every page sets all of it here.
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex,
  markdown,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Text version of the page, for AI agents (written by scripts/build_agent_docs.mjs) */
  markdown?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, ...(markdown ? { types: { "text/markdown": markdown } } : {}) },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "de_CH", url: path, title, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** «Betäubung vorgeschrieben: ja, Höchstdichte im Label vorgeschrieben: nein» */
export const fishText = (code: string) => FISH_QUESTIONS.map((q, i) => `${q.long}: ${SIGN_WORD[code[i] as Answer]}`).join(", ");

/** One line on how an item is rated, as on its tile: grade or score, what it is rated as, origin. */
export function verdictText(it: ShopItem): string {
  if (it.fairFish) return `Wildfang, fair-fish: ${it.fairFish.score} von 10 Punkten für Fischart und Fangmethode`;
  if (it.fish) return `Zuchtfisch, ${fishText(it.fish.code)}`;
  if (it.kind === "plant") return "Laut Zutatenliste ohne tierische Zutat, kein Tierwohl-Wert";
  if (it.kind === "none") return "Ohne Tierwohl-Bewertung";
  if (it.kind === "estimate") return `Tierwohl ${it.assigned ? "von uns zugeordnet" : "geschätzt"}, etwa ${welfareScore(it.points!)} von 100 (${it.ratedAs}), nicht vom STS bewertet`;
  const min = it.kind === "floor" ? "mindestens " : "";
  const parts: string[] = [];
  if (it.grade) parts.push(`${min}${GRADE_NAMES[it.grade]} im STS-Label-Kompass`);
  if (it.points != null) parts.push(`Tierwohl ${min}${welfareScore(it.points)} von 100`);
  if (it.ratedAs && it.ratedAs !== it.label) parts.push(`bewertet als ${it.ratedAs}`);
  if (it.origin) parts.push(it.origin.startsWith("Herkunft") ? it.origin : `Herkunft ${it.origin}`);
  return parts.join(", ");
}

/** Description of a ranking page: how many entries and the best choice, so a snippet carries the answer. */
export function rankingDescription(storeName: string, name: string, items: ShopItem[], best: ShopItem[], estimated: number): string {
  const head = `${name} bei ${storeName}`;
  if (!items.length) return `${head}: für diese Produktgruppe sind noch keine Labels erfasst.`;
  const n = `${items.length} ${items.length === 1 ? "Label oder Marke" : "Labels und Marken"}`;
  if (!best.length && items.some((i) => i.fish)) return `${head}: ${n}. Bei Zuchtfisch steht, ob die Betäubung und eine Höchstdichte vorgeschrieben sind, bei Wildfang die Fangmethode. Jede Angabe mit Quelle.`;
  if (!best.length && estimated) return `${head}: ${n}. ${estimated === items.length ? "" : `Bei ${estimated} davon ist `}${estimated === items.length ? "Der Tierwohl-Wert ist" : "der Tierwohl-Wert"} von uns zugeordnet, der STS hat ${estimated === 1 ? "das Produkt" : "die Produkte"} nicht bewertet.`;
  if (!best.length) return `${head}: ${n} erfasst, für keines gibt es eine Tierwohl-Bewertung der Labels.`;
  const grade = best[0].grade ? ` (${best[0].kind === "floor" ? "mindestens " : ""}${GRADE_NAMES[best[0].grade]})` : "";
  return `${head}: ${n} nach Tierwohl sortiert. ${bestTitle(best[0].points)}: ${best.slice(0, 3).map((i) => i.label).join(", ")}${best.length > 3 ? ` und ${best.length - 3} weitere` : ""}${grade}. Jede Bewertung mit Quelle.`;
}

/** The rating sources used by some items, for citation in structured data. */
export function sourcesOf(items: ShopItem[]) {
  const ids = new Set(items.map((i) => i.sourceId).filter(Boolean));
  return catalog.sources.filter((s) => ids.has(s.id));
}
