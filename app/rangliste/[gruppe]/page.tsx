import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryGlyph } from "../../../components/Animals";
import BackLink from "../../../components/BackLink";
import { FishLegend } from "../../../components/FishSigns";
import { JsonLd } from "../../../components/JsonLd";
import OpenTarget from "../../../components/OpenTarget";
import { Scale } from "../../../components/Rail";
import { A, Items } from "../../../components/Ranking";
import { ScoreBox } from "../../../components/ScoreBox";
import { STORE_LOGO } from "../../../components/StoreLogos";
import { OVERALL, answer, brief, categoryBySlug, elsewhere, elsewhereTitle, listDe, others, overallView, slugOf, standText } from "../../../lib/overall";
import { SITE, pageMetadata, sourcesOf, verdictText } from "../../../lib/seo";
import { CH_LAW_POINTS, FISH_HEAD, GRADE_NAMES, catalog, getStore, welfareScore } from "../../../lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () => OVERALL.map((c) => ({ gruppe: slugOf(c) }));

const load = (slug: string) => {
  const cat = categoryBySlug(slug);
  return cat && overallView(cat.id);
};

export function generateMetadata({ params }: { params: { gruppe: string } }) {
  const o = load(params.gruppe);
  if (!o) return {};
  return pageMetadata({
    title: `${o.view.name}${o.signs ? "" : " nach Tierwohl"}: ${o.stores.length} Läden im Vergleich`,
    description: brief(o),
    path: `/rangliste/${params.gruppe}`,
    markdown: `/rangliste/${params.gruppe}.md`,
  });
}

export default function OverallPage({ params }: { params: { gruppe: string } }) {
  const o = load(params.gruppe);
  if (!o) notFound();
  const { view, signs, main, shown, stores, perStore, fish, open } = o;
  const outside = elsewhere(view.id);
  const hidden = main.length - shown.length;
  const without = perStore.filter((x) => !x.best.length).map((x) => x.store.name);
  const left = [
    hidden > 0 && `${hidden} mit tieferem Wert`,
    fish > 0 && `${fish} mit Zuchtfisch (eigene Liste)`,
    open > 0 && `${open} ${signs ? "ohne diese Zeichen, vor allem Wildfang" : "geschätzte oder nicht bewertete"}`,
  ].filter((x): x is string => !!x);
  const sources = sourcesOf(main);
  const url = `${SITE}/rangliste/${params.gruppe}`;

  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 pt-4">
      <BackLink href="/rangliste">Ranglisten</BackLink>
      <header className="mt-2 flex items-center justify-between gap-4">
        <h1 className="hyphens-auto text-[32px] font-semibold leading-none tracking-[-0.02em]">{view.name}</h1>
        <CategoryGlyph animal={view.animal} product={view.product} size={60} />
      </header>

      <section className="mt-5">
        <h2 className="text-[15px] font-medium text-muted">{signs ? "Betäubung und Höchstdichte im Label vorgeschrieben" : "Das Beste in jedem Laden"}</h2>
        {!signs && <p className="mb-1 text-[13.5px] leading-snug text-muted">Tierwohl-Wert von 0 bis 100, mehr ist besser</p>}
        <ul className="divide-y divide-line">
          {perStore.filter((x) => x.best.length > 0).map(({ store, best: [first, ...more] }) => (
            <li key={store.id}>
              <Link href={`/${store.id}/${view.id}`} className="flex items-center gap-3 py-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={STORE_LOGO[store.id]} alt={store.name} className="h-6 w-14 shrink-0 object-contain object-left" />
                <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug">
                  {first.label}
                  {more.length > 0 && <span className="block text-[13.5px] font-normal text-muted">und {others(more.length)}</span>}
                </span>
                {!signs && <ScoreBox grade={first.grade} points={first.points} floor={first.kind === "floor"} />}
              </Link>
            </li>
          ))}
        </ul>
        {without.length > 0 && <p className="mt-2 text-[14px] text-muted">{listDe(without)}: {signs ? "keiner mit beidem." : "kein bewerteter Eintrag."}</p>}
      </section>

      {outside.length > 0 && (
        <section className="mt-6">
          <h2 className="text-[15px] font-medium text-muted">{elsewhereTitle(outside)}</h2>
          <ul className="mt-1 space-y-1">
            {outside.map((e) => (
              <li key={e.name} className="text-[15px] leading-snug">
                <a href={e.rating} target="_blank" rel="noreferrer" className={`font-medium ${A}`}>
                  {e.name}
                </a>
                , {welfareScore(e.points)} von 100, «{GRADE_NAMES[e.grade]}».{" "}
                {e.url && (
                  <a href={e.url} target="_blank" rel="noreferrer" className={`text-muted ${A}`}>
                    Verkaufsstellen<span className="sr-only"> von {e.name}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="mt-6">
        <summary className="cursor-pointer py-2 text-[15px] underline decoration-line underline-offset-2">{hidden > 0 ? `Die besten ${shown.length} aus allen Läden` : `Alle ${shown.length} aus allen Läden`}</summary>
        {signs && <p className="mb-2 text-[13.5px] text-muted">{FISH_HEAD}</p>}
        <div className="mt-2">
          <Items items={shown} shops />
        </div>
      <p className="mt-4 text-[14.5px] leading-snug text-muted">
        {left.length > 0 ? `Weitere Einträge, ${listDe(left)}, stehen in den Listen der Läden: ` : "Die Listen der Läden: "}
        {stores.map((s, i) => (
          <span key={s.id}>
            {i > 0 && ", "}
            <Link href={`/${s.id}/${view.id}`} className={A}>
              {s.name}
            </Link>
          </span>
        ))}
        .
      </p>
      </details>

      <details className="mt-8 border-t border-line pt-3">
        <summary className="cursor-pointer text-[15px] font-medium">Werte und Quellen</summary>
        {!signs ? (
          <>
            <p className="mt-1 text-[14px] leading-snug text-muted">
              100 ist die Bestwertung des Schweizer Tierschutz STS. «≥» ist ein Mindestwert: Das Label selbst ist nicht bewertet, das Produkt
              erreicht mindestens diesen Wert. Manche Zahlen des STS sind von 2023 oder vom Mai 2026, das steht beim Produkt.
            </p>
            <div className="mt-3">
              <Scale animal={view.animal} law={CH_LAW_POINTS[view.id]} />
            </div>
          </>
        ) : (
          <FishLegend />
        )}
      <footer className="mt-2 space-y-2 text-[14px] leading-relaxed text-muted">
        {catalog.categoryNotes[view.id] && <p>{catalog.categoryNotes[view.id]}</p>}
        <p>
          Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Sortiment Stand {standText(o)}. Das Angebot
          unterscheidet sich je nach Filiale.
        </p>
        <p>
          Quellen:{" "}
          {sources.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ", "}
              <a href={s.url} target="_blank" rel="noreferrer" className={A}>
                {s.name}
              </a>
            </span>
          ))}
          .{" "}
          <Link href="/quellen" className={A}>
            Wie das Ranking entsteht
          </Link>
        </p>
        <p>
          <a href={`/rangliste/${params.gruppe}.md`} className={A}>
            Diese Liste als Text
          </a>
          , zum Beispiel für KI-Assistenten.
        </p>
      </footer>
      </details>
      <OpenTarget />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${view.name} ${signs ? "im Vergleich" : "nach Tierwohl"} bei ${listDe(stores.map((s) => s.name))}`,
          description: answer(o),
          url,
          inLanguage: "de-CH",
          dateModified: o.to,
          itemListOrder: `https://schema.org/${signs ? "ItemListUnordered" : "ItemListOrderDescending"}`,
          numberOfItems: shown.length,
          itemListElement: shown.map((it, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: `${it.label} (${getStore(it.store)?.name})`,
            description: verdictText(it),
            url: `${SITE}/${it.store}/${it.category}#${it.id}`,
          })),
          citation: sources.map((s) => ({ "@type": "CreativeWork", name: s.name, publisher: s.publisher, url: s.url })),
        }}
      />
    </main>
  );
}
