import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryGlyph } from "../../../components/Animals";
import BackLink from "../../../components/BackLink";
import { FishLegend } from "../../../components/FishSigns";
import { A, Items } from "../../../components/Ranking";
import { Scale } from "../../../components/Rail";
import { JsonLd } from "../../../components/JsonLd";
import { overallView, slugOf } from "../../../lib/overall";
import { SITE, SITE_NAME, pageMetadata, rankingDescription, sourcesOf, verdictText } from "../../../lib/seo";
import {
  bestTitle,
  CATEGORIES,
  CH_LAW_POINTS,
  FISH_HEAD,
  STORES,
  catalog,
  MIN_INDEXED,
  getStore,
  getView,
  itemsOf,
  ranking,
  relatedSorts,
  sortsWithItems,
  standDate,
} from "../../../lib/shop";

export const dynamicParams = false;
export function generateStaticParams() {
  // every category, and the sorts below it that have entries in the store (/coop/brie)
  return STORES.flatMap((s) =>
    CATEGORIES.flatMap((c) => [c.id, ...sortsWithItems(s.id, c.id).map((x) => x.view.id)]).map((category) => ({ store: s.id, category })),
  );
}
export function generateMetadata({ params }: { params: { store: string; category: string } }) {
  const store = getStore(params.store);
  const view = getView(params.category);
  if (!store || !view) return {};
  const { ranked, best, estimated } = ranking(itemsOf(store.id, view));
  return pageMetadata({
    title: `${view.name} bei ${store.name} · ${SITE_NAME}`,
    description: rankingDescription(store.name, view.name, ranked, best, estimated.length),
    path: `/${store.id}/${view.id}`,
    // Text version with every detail, for AI agents (written by scripts/build_agent_docs.mjs)
    markdown: `/${store.id}/${view.id}.md`,
    // an empty group or a sort with one or two entries: keep it out of search results
    noindex: ranked.length < (view.sort ? MIN_INDEXED : 1),
  });
}

const sourceById = new Map(catalog.sources.map((s) => [s.id, s]));

export default function RankingPage({ params }: { params: { store: string; category: string } }) {
  const store = getStore(params.store);
  const view = getView(params.category);
  if (!store || !view) notFound();
  const { cat } = view;

  const { ranked: items, sts, farmed, plant, estimated, wild, unrated, best, rest } = ranking(itemsOf(store.id, view));
  const sorts = view.sort ? [] : [...sortsWithItems(store.id, cat.id), ...relatedSorts(store.id, cat.id)];
  const note = catalog.categoryNotes[cat.id];
  const usedSources = [...new Set(items.map((i) => i.sourceId).filter(Boolean))] as string[];
  const law = CH_LAW_POINTS[cat.id];

  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 pt-4">
      {view.sort ? (
        <BackLink href={`/${store.id}/${cat.id}`}>
          {cat.name} bei {store.name}
        </BackLink>
      ) : (
        <BackLink href={`/${store.id}`}>{store.name}</BackLink>
      )}

      <header className="mt-2 flex items-center justify-between gap-4">
        <h1 className="hyphens-auto text-[32px] font-semibold leading-none tracking-[-0.02em]">{view.name}</h1>
        <CategoryGlyph animal={view.animal} product={view.product} size={60} />
      </header>

      {sorts.length > 1 && <Sorts store={store.id} sorts={sorts} />}

      {items.length === 0 && (
        <p className="mt-10 text-[16px] text-muted">Für diese Produktgruppe haben wir bei {store.name} noch keine Labels erfasst.</p>
      )}

      {best.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 text-[15px] font-medium text-muted">{bestTitle(best[0].points)}{best.length > 1 ? ", gleich gut" : ""}</h2>
          <Items items={best} big />
        </section>
      )}

      {rest.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[15px] font-medium text-muted">Weitere, nach Tierwohl</h2>
          <Items items={rest} />
        </section>
      )}

      {farmed.length > 0 && (
        <section className={best.length ? "mt-7" : "mt-5"}>
          <h2 className="text-[15px] font-medium text-muted">Zuchtfisch, ohne Tierwohl-Wert</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">{FISH_HEAD}</p>
          <Items items={farmed} />
        </section>
      )}

      {plant.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[15px] font-medium text-muted">Laut Packung ohne tierische Zutat</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">
            Ob ein Aroma vom Tier stammt, steht meist nicht dabei.
          </p>
          <Items items={plant} />
        </section>
      )}

      {estimated.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[15px] font-medium text-muted">Von uns zugeordnet</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">
            Der STS hat diese Produkte nicht bewertet. Wonach wir sie zuordnen, steht bei jedem.
          </p>
          <Items items={estimated} />
        </section>
      )}

      {wild.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[15px] font-medium text-muted">Wildfang, ohne Tierwohl-Wert</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">
            MSC bewertet Bestände und Fischerei, nicht das Tierwohl.
          </p>
          <Items items={wild} />
        </section>
      )}

      {unrated.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[15px] font-medium text-muted">Ohne Tierwohl-Bewertung</h2>
          <Items items={unrated} />
        </section>
      )}

      {(sts.length > 0 || farmed.length > 0 || estimated.length > 0) && (
        <details className="mt-10 border-t border-line pt-3">
          <summary className="cursor-pointer text-[15px] font-medium">{sts.length || estimated.length ? "So liest du den Tierwohl-Wert" : "So liest du die Zeichen"}</summary>
          {(sts.length > 0 || estimated.length > 0) && (
            <>
              <p className="mt-1 text-[14px] leading-snug text-muted">
                Tierwohl-Wert von 0 bis 100, mehr ist besser. 100 ist die Bestwertung des Schweizer Tierschutz STS. Ein «≥» heisst:
                das Label selbst ist nicht bewertet, das Produkt erreicht mindestens diesen Wert. Ein «≈» heisst: Der STS hat das
                Produkt nicht bewertet, wonach wir es zuordnen, steht dabei.
              </p>
              <div className="mt-3">
                <Scale animal={view.animal} law={law} />
              </div>
            </>
          )}
          {farmed.length > 0 && <FishLegend />}
        </details>
      )}

      <details className="mt-3 border-t border-line pt-3">
        <summary className="cursor-pointer text-[15px] font-medium">Stand und Quellen</summary>
      <footer className="mt-2 space-y-2 text-[14px] leading-relaxed text-muted">
        {note && <p>{note}</p>}
        <p>
          Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Sortiment Stand{" "}
          {new Date(standDate(store.id, cat.id)).toLocaleDateString("de-CH")}, kann je nach Filiale abweichen.
        </p>
        {usedSources.length > 0 && (
          <p>
            Quellen:{" "}
            {usedSources.map((id, i) => {
              const s = sourceById.get(id);
              return s ? (
                <span key={id}>
                  {i > 0 && ", "}
                  <a href={s.url} target="_blank" rel="noreferrer" className={A}>
                    {s.name}
                  </a>
                </span>
              ) : null;
            })}
            .{" "}
            <Link href="/quellen" className={A}>
              Wie das Ranking entsteht
            </Link>
          </p>
        )}
        <p>
          <a href={`/${store.id}/${view.id}.md`} className={A}>
            Diese Liste als Text
          </a>{" "}
          mit allen Details, zum Beispiel für KI-Assistenten.
        </p>
        {!view.sort && overallView(cat.id) && (
          <p>
            <Link href={`/rangliste/${slugOf(cat)}`} className={A}>
              {cat.name} in allen fünf Läden vergleichen
            </Link>
          </p>
        )}
      </footer>
      </details>
      {items.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `${view.name} bei ${store.name}${sts.length ? ", nach Tierwohl sortiert" : ""}`,
            url: `${SITE}/${store.id}/${view.id}`,
            inLanguage: "de-CH",
            dateModified: standDate(store.id, cat.id),
            itemListOrder: `https://schema.org/${sts.length ? "ItemListOrderDescending" : "ItemListUnordered"}`,
            numberOfItems: items.length,
            itemListElement: [...best, ...rest, ...farmed, ...plant, ...estimated, ...wild, ...unrated].map((it, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: it.label,
              description: verdictText(it),
              url: `${SITE}/${store.id}/${view.id}#${it.id}`,
            })),
            citation: sourcesOf(items).map((s) => ({ "@type": "CreativeWork", name: s.name, publisher: s.publisher, url: s.url })),
          }}
        />
      )}
    </main>
  );
}

/** The kinds of product in this category, each with its own ranking; the most frequent ones first. */
function Sorts({ store, sorts }: { store: string; sorts: ReturnType<typeof sortsWithItems> }) {
  // taxonomy order puts the best-known sorts first; the rest alphabetically
  const shown = sorts.slice(0, sorts.length > 14 ? 12 : 14);
  const more = sorts.slice(shown.length).sort((a, b) => a.view.name.localeCompare(b.view.name, "de"));
  const list = (xs: typeof sorts) => (
    <ul className="flex flex-wrap gap-x-4">
      {xs.map(({ view, count }) => (
        <li key={view.id}>
          <Link href={`/${store}/${view.id}`} className={`inline-block py-1.5 text-[15.5px] ${A}`}>
            {view.name}
            <span className="ml-1 text-[12.5px] tabular-nums text-muted">{count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label="Sorten" className="mt-4 border-y border-line py-2">
      {list(shown)}
      {more.length > 0 && (
        <details>
          <summary className="cursor-pointer py-1.5 text-[14px] text-muted">{more.length} weitere Sorten</summary>
          {list(more)}
        </details>
      )}
    </nav>
  );
}
