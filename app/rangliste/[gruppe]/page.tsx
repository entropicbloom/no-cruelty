import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryGlyph } from "../../../components/Animals";
import BackLink from "../../../components/BackLink";
import { JsonLd } from "../../../components/JsonLd";
import { Scale } from "../../../components/Rail";
import { A, Items } from "../../../components/Ranking";
import { ScoreBox } from "../../../components/ScoreBox";
import { STORE_LOGO } from "../../../components/StoreLogos";
import { OVERALL, SHOWN, answer, categoryBySlug, others, overallView, slugOf, standText } from "../../../lib/overall";
import { SITE, SITE_NAME, pageMetadata, sourcesOf, verdictText } from "../../../lib/seo";
import { CH_LAW_POINTS, STORES, catalog, getStore } from "../../../lib/shop";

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
    title: `${o.view.name} nach Tierwohl: Migros, Coop, Aldi, Lidl und Denner im Vergleich · ${SITE_NAME}`,
    description: `${answer(o)} Mit Quelle und Datum.`,
    path: `/rangliste/${params.gruppe}`,
    markdown: `/rangliste/${params.gruppe}.md`,
  });
}

export default function OverallPage({ params }: { params: { gruppe: string } }) {
  const o = load(params.gruppe);
  if (!o) notFound();
  const { view, main, best, perStore, open } = o;
  const rest = main.slice(best.length, Math.max(SHOWN, best.length));
  const hidden = main.length - best.length - rest.length;
  const sources = sourcesOf(main);
  const url = `${SITE}/rangliste/${params.gruppe}`;

  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 pt-4">
      <BackLink href="/rangliste">Alle Läden</BackLink>
      <header className="mt-2 flex items-center justify-between gap-4">
        <h1 className="hyphens-auto text-[32px] font-semibold leading-none tracking-[-0.02em]">{view.name} nach Tierwohl</h1>
        <CategoryGlyph animal={view.animal} product={view.product} size={60} />
      </header>
      <p className="mt-4 text-[16px] leading-snug">{answer(o)}</p>
      <p className="mt-1 text-[13.5px] text-muted">Sortiment Stand {standText(o)}.</p>

      <section className="mt-7">
        <h2 className="mb-1 text-[15px] font-medium text-muted">Das Beste in jedem Laden</h2>
        <ul className="divide-y divide-line">
          {perStore.map(({ store, best: [first, ...more] }) => (
            <li key={store.id}>
              <Link href={`/${store.id}/${view.id}`} className="flex items-center gap-3 py-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={STORE_LOGO[store.id]} alt={store.name} className="h-6 w-14 shrink-0 object-contain object-left" />
                <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug">
                  {first.label}
                  {more.length > 0 && <span className="block text-[13.5px] font-normal text-muted">und {others(more.length)}, gleich gut</span>}
                </span>
                <ScoreBox grade={first.grade} points={first.points} aliScore={first.aliScore} floor={first.kind === "floor"} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="mb-2 text-[15px] font-medium text-muted">Rangliste über alle Läden</h2>
        <Items items={[...best, ...rest]} shops />
      </section>

      <p className="mt-4 text-[14.5px] leading-snug text-muted">
        {hidden > 0 && `${hidden} weitere mit tieferem Wert `}
        {hidden > 0 && open > 0 && "und "}
        {open > 0 && `${open} geschätzte oder nicht bewertete Einträge `}
        {hidden + open > 0 && "stehen in den Listen der Läden: "}
        {STORES.map((s, i) => (
          <span key={s.id}>
            {i > 0 && ", "}
            <Link href={`/${s.id}/${view.id}`} className={A}>
              {s.name}
            </Link>
          </span>
        ))}
        .
      </p>

      <section className="mt-8 rounded-2xl border border-line p-4">
        <h2 className="text-[15px] font-medium">So liest du den Tierwohl-Wert</h2>
        {main[0].points != null ? (
          <>
            <p className="mt-1 text-[14px] leading-snug text-muted">
              0 bis 100, mehr ist besser. 100 ist die Bestwertung des Schweizer Tierschutz STS. Ein «≥» heisst: Das Label selbst ist nicht
              bewertet, das Produkt erreicht mindestens diesen Wert.
            </p>
            <div className="mt-3">
              <Scale animal={view.animal} law={CH_LAW_POINTS[view.id]} />
            </div>
          </>
        ) : (
          <p className="mt-1 text-[14px] leading-snug text-muted">
            Zuchtfisch: 0 bis 10 Punkte für die Tierwohl-Vorgaben des Zertifikats (Aquatic Life Institute), mehr ist besser. Wildfang hat keinen
            Tierwohl-Wert.
          </p>
        )}
      </section>

      <footer className="mt-6 space-y-2 text-[13px] leading-relaxed text-muted">
        {catalog.categoryNotes[view.id] && <p>{catalog.categoryNotes[view.id]}</p>}
        <p>Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Das Angebot unterscheidet sich je nach Filiale.</p>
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${view.name} nach Tierwohl, Migros, Coop, Aldi, Lidl und Denner im Vergleich`,
          description: answer(o),
          url,
          inLanguage: "de-CH",
          dateModified: o.to,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: best.length + rest.length,
          itemListElement: [...best, ...rest].map((it, i) => ({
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
