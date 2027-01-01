import Link from "next/link";
import { notFound } from "next/navigation";
import { PageField } from "../../../components/Field";
import { FishLegend } from "../../../components/FishSigns";
import { Arrow } from "../../../components/Compare";
import OpenTarget from "../../../components/OpenTarget";
import { A, Items, Rows } from "../../../components/Ranking";
import { ScoreBox } from "../../../components/ScoreBox";
import { Scale } from "../../../components/Rail";
import { JsonLd } from "../../../components/JsonLd";
import { articleFor, kindsOf, linkTo, short } from "../../../lib/compare";
import { isRegional, overallView, slugOf } from "../../../lib/overall";
import { SITE, SITE_NAME, pageMetadata, rankingDescription, sourcesOf, verdictText } from "../../../lib/seo";
import { FIELD } from "../../../lib/base";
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
  type StoreId,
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

export function generateViewport({ params }: { params: { category: string } }) {
  const view = getView(params.category);
  return view ? { themeColor: FIELD[view.animal] } : {};
}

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
  // a group opens with its narrow kinds; a short one shows its products at once
  const byKind = sorts.length > 2 && items.length > 12;
  const ordered = [...best, ...rest, ...farmed, ...plant, ...estimated, ...wild, ...unrated];
  const single = byKind ? ordered.filter((i) => !kindsOf({ o: i.sorts }).length) : [];
  // said once above the list where all of them lack it for the same reason
  const reasons = unrated.map((i) => (i.note ?? "").match(/^Die STS-Milchbewertung gilt nur für Kuhmilch/)?.[0]);
  const why = reasons.length && reasons.every(Boolean) ? "Der Schweizer Tierschutz bewertet nur Kuhmilch. Für Schaf-, Ziegen- und Büffelmilch gibt es keinen Vergleich, auch nicht für Bio." : undefined;
  const signsOnly = !sts.length && !estimated.length;

  const sectionTitle = (text: string, more?: string) => (
    <div className="mb-2">
      <h2 className="text-[15px] font-medium text-muted">{text}</h2>
      {more && <p className="text-[13.5px] leading-snug text-muted">{more}</p>}
    </div>
  );
  const list = (
    <>
      {best.length > 0 && (
        <section className="mt-5">
          {sectionTitle(`${bestTitle(best[0].points)}${best.length > 1 ? ", gleich gut" : ""}`)}
          <Items items={best} big page={view.id} />
        </section>
      )}
      {rest.length > 0 && (
        <section className="mt-7">
          {sectionTitle("Weitere, nach Tierwohl")}
          <Items items={rest} page={view.id} />
        </section>
      )}
      {farmed.length > 0 && (
        <section className={best.length ? "mt-7" : "mt-5"}>
          {sectionTitle("Zuchtfisch, ohne Tierwohl-Wert", FISH_HEAD)}
          <Items items={farmed} page={view.id} />
        </section>
      )}
      {plant.length > 0 && (
        <section className="mt-7">
          {sectionTitle("Laut Packung ohne tierische Zutat")}
          <Items items={plant} page={view.id} />
        </section>
      )}
      {estimated.length > 0 && (
        <section className="mt-7">
          {sectionTitle("Vom STS nicht bewertet, von uns zugeordnet")}
          <Items items={estimated} page={view.id} />
        </section>
      )}
      {wild.length > 0 && (
        <section className="mt-7">
          {sectionTitle("Wildfang, ohne Tierwohl-Wert")}
          <Items items={wild} page={view.id} />
        </section>
      )}
      {unrated.length > 0 && (
        <section className="mt-7">
          {sectionTitle("Ohne Tierwohl-Wert", why)}
          <Items items={unrated} page={view.id} />
        </section>
      )}
    </>
  );

  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 sm:pt-2">
      <PageField
        animal={view.animal}
        title={view.name}
        back={view.sort ? { href: `/${store.id}/${cat.id}`, label: `${cat.name} bei ${store.name}` } : { href: `/${store.id}`, label: store.name }}
      />

      {items.length > 0 && !signsOnly && <p className="mt-2 text-[13.5px] text-muted">Tierwohl-Wert von 0 bis 100, mehr ist besser</p>}

      {items.length === 0 && (
        <p className="mt-10 text-[16px] text-muted">Für diese Produktgruppe haben wir bei {store.name} noch keine Labels erfasst.</p>
      )}

      {byKind && <Kinds store={store.id} sorts={sorts} />}
      {byKind ? (
        <>
          {single.length > 0 && (
            <section className="mt-7">
              {sectionTitle("Ohne eigene Art")}
              <Items items={single} page={view.id} />
            </section>
          )}
          <details className="mt-5">
            <summary className="cursor-pointer py-2 text-[15px] underline decoration-line underline-offset-2">Alle {items.length} in einer Liste</summary>
            <Rows items={ordered} />
          </details>
        </>
      ) : (
        list
      )}

      <details className="mt-10 border-t border-line pt-3">
        <summary className="cursor-pointer text-[15px] font-medium">Werte und Quellen</summary>
        <footer className="mt-2 space-y-3 text-[14px] leading-relaxed text-muted">
          {(sts.length > 0 || estimated.length > 0) && (
            <>
              <p>
                100 ist die Bestwertung des Schweizer Tierschutz STS. «≥» ist ein Mindestwert: Das Label selbst ist nicht bewertet, das
                Produkt erreicht mindestens diesen Wert. «≈» mit gestricheltem Rand: Der STS hat das Produkt nicht bewertet, die Zuordnung
                ist von uns. Manche Zahlen des STS sind von 2023 oder vom Mai 2026, das steht beim Produkt.
              </p>
              <Scale animal={view.animal} law={law} />
            </>
          )}
          {farmed.length > 0 && <FishLegend />}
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
        </footer>
      </details>
      {!view.sort && overallView(cat.id) && (
        <p className="mt-3 border-t border-line pt-3 text-[15px]">
          <Link href={`/rangliste/${slugOf(cat)}`} className={A}>
            {cat.name} in allen fünf Läden
          </Link>
        </p>
      )}
      <OpenTarget group={view.sort ? `/${store.id}/${cat.id}` : undefined} />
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
            itemListElement: ordered.map((it, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: it.label,
              description: verdictText(it),
              url: byKind ? SITE + linkTo(short(it)) : `${SITE}/${store.id}/${view.id}#${it.id}`,
            })),
            citation: sourcesOf(items).map((s) => ({ "@type": "CreativeWork", name: s.name, publisher: s.publisher, url: s.url })),
          }}
        />
      )}
    </main>
  );
}

/** The narrow kinds of a group, each with the best of it: salami with salami, ham with ham. */
function Kinds({ store, sorts }: { store: StoreId; sorts: ReturnType<typeof sortsWithItems> }) {
  // fish has no value at all
  const fish = sorts.some(({ view }) => itemsOf(store, view).some((i) => i.category === "fish_seafood" && i.fish));
  return (
    <nav aria-label="Arten" className="mt-5">
      <h2 className="text-[15px] font-medium text-muted">{fish ? "Nach Art" : "Höchster Wert pro Art"}</h2>
      <ul className="mt-1 divide-y divide-line">
        {sorts.map(({ view }) => {
          const { best, estimated, farmed } = ranking(itemsOf(store, view));
          const first = best.find((i) => !isRegional(i)) ?? best[0] ?? (farmed[0]?.fish?.code === "++" ? farmed[0] : undefined) ?? estimated[0];
          return (
            <li key={view.id}>
              <Link href={`/${store}/${view.id}`} className="flex items-center gap-3 py-2.5">
                {first && !first.fish && first.category !== "fish_seafood" && <ScoreBox grade={first.grade} points={first.points} floor={first.kind === "floor"} estimate={first.kind === "estimate"} />}
                <span className="min-w-0 flex-1">
                  <span className="block text-[16.5px] font-medium leading-snug">{view.name}</span>
                  {(first || !fish) && <span className="block text-[13.5px] leading-snug text-muted">{first ? articleFor(view.id, first.label, [...(first.links ?? []).map((l) => l.name), ...(first.examples?.split(", ") ?? [])]) : "ohne Tierwohl-Wert"}</span>}
                </span>
                <Arrow />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
