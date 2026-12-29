import Link from "next/link";
import { AnimalGlyph, CategoryGlyph } from "../components/Animals";
import { JsonLd } from "../components/JsonLd";
import { OLD_NAME, SITE, SITE_NAME, pageMetadata } from "../lib/seo";
import { CATEGORIES, FISH_NOTE, STORES, getView, itemsOf, ranking, type ShopItem } from "../lib/shop";
import { isRegional, named, overallView, slugOf } from "../lib/overall";
import Groups, { type GroupTile, type Top } from "./Groups";
import Scanner from "./Scanner";
import StartSearch from "./StartSearch";

const DESCRIPTION =
  "Tierwohl im Laden: Welches Label im Regal ist für die Tiere am besten? Labels und Marken bei Migros, Coop, Aldi, Lidl und Denner nach Tierwohl sortiert, mit Bewertungen des Schweizer Tierschutz STS.";

export const metadata = pageMetadata({ title: `${SITE_NAME}: ${OLD_NAME} vergleichen`, description: DESCRIPTION, path: "/", markdown: "/llms.txt" });

const top = (best: ShopItem[], label: string): Top => ({ label, more: best.length - 1, g: best[0].grade, p: best[0].points, floor: best[0].kind === "floor" });
const GROUPS: GroupTile[] = CATEGORIES.map((c) => {
  const over = overallView(c.id);
  const shops: GroupTile["shops"] = {};
  for (const s of STORES) {
    const items = itemsOf(s.id, getView(c.id)!);
    if (!items.length) continue;
    const { best, estimated, farmed } = ranking(items);
    // among equals what every branch may have comes first
    const first = best.find((i) => !isRegional(i)) ?? best[0];
    shops[s.id] = first ? top([first, ...best.filter((i) => i !== first)], first.label + (isRegional(first) ? " (nur regional)" : "")) : farmed.length ? FISH_NOTE : estimated.length ? "Nur Schätzungen" : "Ohne Bewertung";
  }
  return { id: c.id, slug: slugOf(c), name: c.name, animal: c.animal, product: c.product, all: over ? over.signs ? FISH_NOTE : top(over.best, named(over.best[0])) : null, shops };
});

/** Phones: above all the photo field. Wide screens (`lg`): shops and search first, scanning beside them, all groups below. */
export default function Start() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-5 lg:max-w-[1080px] lg:px-8 lg:pt-10">
      <header className="mb-3 flex items-end justify-between px-1 lg:mb-10 lg:justify-start lg:gap-5 lg:px-0">
        <h1 className="text-[clamp(19px,5.7vw,22px)] font-semibold lg:text-[34px] leading-none tracking-[-0.01em]">{SITE_NAME}</h1>
        <span className="flex items-end gap-0.5" aria-hidden>
          <AnimalGlyph animal="cow" size={34} />
          <AnimalGlyph animal="pig" size={30} />
          <AnimalGlyph animal="hen" size={25} />
        </span>
      </header>

      {/* on wide screens the parts of the scanner become cells of this grid (`lg:contents`) */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-14">
        <Scanner beside />
        <div className="mt-4 lg:col-start-1 lg:row-span-3 lg:row-start-2 lg:mt-7">
          <StartSearch />
        </div>
      </div>

      <section aria-labelledby="gruppen" className="mt-14 hidden lg:block">
        <Groups groups={GROUPS} />
      </section>

      <Link href="/rangliste" className="mt-9 flex h-16 items-center gap-3 rounded-xl bg-white pl-3 pr-4 active:translate-y-px lg:hidden">
        <span className="flex items-center gap-1" aria-hidden>
          <CategoryGlyph animal="hen" product="egg" size={30} />
          <CategoryGlyph animal="cow" product="cheese" size={30} />
          <CategoryGlyph animal="pig" product="sausage" size={30} />
        </span>
        <span className="flex-1 text-[16px] font-medium">Alle Ranglisten</span>
        <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden className="text-muted">
          <path d="M1 7h13M9 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>

      <footer className="mt-auto flex flex-wrap gap-x-3 px-1 pt-8 text-[13.5px] text-muted lg:px-0 lg:pt-14">
        <Link href="/quellen" className="py-1.5 underline decoration-line underline-offset-2">
          Quellen und Methode
        </Link>
        <Link href="/datenschutz" className="py-1.5 underline decoration-line underline-offset-2">
          Datenschutz
        </Link>
        <details className="group open:order-last open:w-full">
          <summary className="cursor-pointer py-1.5 underline decoration-line underline-offset-2">Über diese Seite</summary>
          <p className="max-w-[60ch] pb-2 leading-relaxed">
            Welches Label ist für die Tiere am besten? Verglichen sind Fleisch, Wurst, Eier, Milch, Käse und Fisch bei Migros, Coop, Aldi, Lidl und
            Denner. Die Bewertungen stammen vom Schweizer Tierschutz STS und weiteren genannten Quellen. Unabhängiges Projekt ohne Verbindung zu
            den Detailhändlern.
          </p>
        </details>
      </footer>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE}/#website`,
          // the name Google shows above a result; decided by Google in the end
          name: SITE_NAME,
          alternateName: [OLD_NAME, "tierwohlcheck.ch"],
          url: `${SITE}/`,
          inLanguage: "de-CH",
          description: DESCRIPTION,
        }}
      />
    </main>
  );
}
