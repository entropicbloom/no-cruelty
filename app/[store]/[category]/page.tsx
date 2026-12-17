import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryGlyph } from "../../../components/Animals";
import BackLink from "../../../components/BackLink";
import { LabelLogo } from "../../../components/LabelLogo";
import { ScoreBox } from "../../../components/ScoreBox";
import { Rail, Scale } from "../../../components/Rail";
import { JsonLd } from "../../../components/JsonLd";
import { SITE, SITE_NAME, pageMetadata, rankingDescription, sourcesOf, verdictText } from "../../../lib/seo";
import {
  CATEGORIES,
  CH_LAW_POINTS,
  GRADE_TEXT,
  GRADE_NAMES,
  STORES,
  catalog,
  MIN_INDEXED,
  getCategory,
  getStore,
  getView,
  itemsOf,
  ranking,
  sortsWithItems,
  standDate,
  welfareScore,
  type AnimalKey,
  type Category,
  type Grade,
  type ShopItem,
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
const A = "underline decoration-line underline-offset-2 hover:decoration-ink";

export default function RankingPage({ params }: { params: { store: string; category: string } }) {
  const store = getStore(params.store);
  const view = getView(params.category);
  if (!store || !view) notFound();
  const { cat } = view;

  const { ranked: items, sts, ali, estimated, wild, unrated, best, rest } = ranking(itemsOf(store.id, view));
  const sorts = view.sort ? [] : sortsWithItems(store.id, cat.id);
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
          <h2 className="mb-2 text-[15px] font-medium text-muted">{best.length > 1 ? "Beste Wahl, gleich gut" : "Beste Wahl"}</h2>
          <ul className="space-y-2.5">
            {best.map((it) => (
              <Tile key={it.id} item={it} big />
            ))}
          </ul>
        </section>
      )}

      {rest.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[15px] font-medium text-muted">{sts.length ? "Weitere, nach Tierwohl" : "Weitere Zertifikate"}</h2>
          <ul className="space-y-2.5">
            {rest.map((it) => (
              <Tile key={it.id} item={it} />
            ))}
          </ul>
        </section>
      )}

      {sts.length > 0 && ali.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[15px] font-medium text-muted">Zuchtfisch nach Zertifikat</h2>
          <ul className="space-y-2.5">
            {ali.map((it) => (
              <Tile key={it.id} item={it} />
            ))}
          </ul>
        </section>
      )}

      {estimated.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[15px] font-medium text-muted">Geschätzt</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">
            Die Herkunft oder Haltung ist nicht angegeben oder nicht bewertet. Gerechnet ist mit dem, was im Herstellungsland mindestens gilt.
          </p>
          <ul className="space-y-2.5">
            {estimated.map((it) => (
              <Tile key={it.id} item={it} />
            ))}
          </ul>
        </section>
      )}

      {wild.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[15px] font-medium text-muted">Wildfang, ohne Tierwohl-Wert</h2>
          <p className="mb-2 mt-0.5 text-[13.5px] leading-snug text-muted">
            MSC bewertet Bestände und Fischerei, nicht das Tierwohl. Für die Fische zählt, wie sie gefangen werden. fair-fish hat dazu erst
            wenige Fangarten geprüft, unter üblichen Bedingungen kam keine über 1 von 10 Punkten.
          </p>
          <ul className="space-y-2.5">
            {wild.map((it) => (
              <Tile key={it.id} item={it} />
            ))}
          </ul>
        </section>
      )}

      {unrated.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[15px] font-medium text-muted">Ohne Tierwohl-Bewertung</h2>
          <ul className="space-y-2.5">
            {unrated.map((it) => (
              <Tile key={it.id} item={it} />
            ))}
          </ul>
        </section>
      )}

      {(sts.length > 0 || ali.length > 0 || estimated.length > 0) && (
        <section className="mt-10 rounded-2xl border border-line p-4">
          <h2 className="text-[15px] font-medium">So liest du den Tierwohl-Wert</h2>
          {(sts.length > 0 || estimated.length > 0) && (
            <>
              <p className="mt-1 text-[14px] leading-snug text-muted">
                Tierwohl-Wert von 0 bis 100, mehr ist besser. 100 ist die Bestwertung des Schweizer Tierschutz STS. Ein «≥» heisst:
                das Label selbst ist nicht bewertet, das Produkt erreicht mindestens diesen Wert. Ein «≈» heisst: geschätzt nach den Regeln
                des Herstellungslandes.
              </p>
              <div className="mt-3">
                <Scale animal={view.animal} law={law} />
              </div>
            </>
          )}
          {ali.length > 0 && (
            <p className="mt-2 text-[14px] leading-snug text-muted">
              Zuchtfisch: Punkte von 0 bis 10 für die Tierwohl-Vorgaben des Zertifikats (Aquatic Life Institute). Mehr ist besser.
            </p>
          )}
        </section>
      )}

      <footer className="mt-6 space-y-2 text-[13px] leading-relaxed text-muted">
        {note && <p>{note}</p>}
        <p>
          Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Sortiment Stand{" "}
          {new Date(standDate(cat.id)).toLocaleDateString("de-CH")}, kann je nach Filiale abweichen.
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
      {items.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `${view.name} bei ${store.name}, nach Tierwohl sortiert`,
            url: `${SITE}/${store.id}/${view.id}`,
            inLanguage: "de-CH",
            dateModified: standDate(cat.id),
            itemListOrder: "https://schema.org/ItemListOrderDescending",
            numberOfItems: items.length,
            itemListElement: [...best, ...rest, ...(sts.length ? ali : []), ...estimated, ...wild, ...unrated].map((it, i) => ({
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
  const byCount = [...sorts].sort((a, b) => b.count - a.count);
  const shown = byCount.slice(0, 8);
  const more = byCount.slice(8).sort((a, b) => a.view.name.localeCompare(b.view.name, "de"));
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

function kindLine(it: ShopItem): string | null {
  switch (it.kind) {
    case "estimate":
      return it.ratedAs ? `geschätzt nach ${it.ratedAs}` : null;
    case "mapped":
      return it.ratedAs ? `bewertet als ${it.ratedAs}` : null;
    case "derived":
      return it.ratedAs ? `abgeleitet von ${it.ratedAs}` : "abgeleitet";
    case "floor":
      return it.ratedAs ? `mindestens ${it.ratedAs}` : null;
    default:
      return it.ratedAs && it.ratedAs !== it.label ? it.ratedAs : null;
  }
}

const SPECIES_ANIMAL: Record<string, AnimalKey> = { Rind: "cow", Kalb: "calf", Schwein: "pig", Poulet: "hen", Truthahn: "turkey", Lamm: "sheep", Eier: "hen", Milch: "cow" };
const MIXED = new Set(["charcuterie", "sandwich", "salad", "snack", "asia", "ready_meal", "breaded", "soup_sauce", "baby", "sweets", "bakery"]);

/** For derived ratings the rail shows the animal the rating comes from (e.g. a beef Landjäger shows a cow). */
function railAnimal(it: ShopItem): AnimalKey {
  const cat = getCategory(it.category) as Category; // on a sort page the item may come from another category
  const species = it.ratedAs?.split(", ").find((part) => part in SPECIES_ANIMAL);
  return (MIXED.has(cat.id) && species && SPECIES_ANIMAL[species]) || cat.animal;
}

/** What an estimate assumes, in short (first part of ratedAs). */
const ASSUMED: Record<string, string> = {
  "CH-Gesetzgebung": "Schweizer Gesetz",
  "EU Gesetzgebung": "EU-Gesetz",
  "Weltweit ohne geprüfte Standards": "Land ohne geprüfte Standards",
  "EU-Bio": "EU-Bio",
  "EU Freilandhaltung": "EU-Freiland",
  "EU Bodenhaltung": "EU-Bodenhaltung",
};

/** Short verdict under the label name: the Label-Kompass grade, else what kind of value it is. */
function verdict(it: ShopItem): { text: string; color?: string } | null {
  if (it.grade) return { text: `${it.kind === "floor" ? "mindestens " : ""}${GRADE_NAMES[it.grade]}`, color: GRADE_TEXT[it.grade] };
  if (it.kind === "estimate") return { text: `geschätzt: ${ASSUMED[it.ratedAs?.split(", ")[0] ?? ""] ?? it.ratedAs}` };
  if (it.points != null) return { text: it.kind === "floor" ? "Mindestwert, ältere STS-Punkte" : "ältere STS-Punkte" };
  if (it.catch) return { text: `Fang: ${it.catch}${it.fairFish ? ` (fair-fish: ${it.fairFish.score} von 10)` : ""}` };
  if (it.aliScore != null) return { text: `${it.kind === "floor" ? "mindestens " : ""}Zertifikat ${it.ratedAs ?? ""}`.trim() };
  return null;
}

function Tile({ item: it, big }: { item: ShopItem; big?: boolean }) {
  const src = it.sourceId ? sourceById.get(it.sourceId) : undefined;
  const hasRail = it.kind !== "none" && (it.points != null || it.aliScore != null);
  const frac = it.points != null ? welfareScore(it.points) / 100 : it.aliScore != null ? it.aliScore / 10 : 0;
  const v = verdict(it);
  const meta = [it.origin, kindLine(it)].filter(Boolean).join(", ");

  return (
    <li id={it.id} className="scroll-mt-6">
      <details className={`group rounded-2xl border bg-white shadow-[0_1px_0_#cdd4c6] ${big ? "border-ink/30" : "border-line"}`}>
        <summary className="flex cursor-pointer items-center gap-3 p-3">
          <ScoreBox
            grade={it.grade}
            points={it.kind === "none" ? null : it.points}
            aliScore={it.kind === "none" ? null : it.aliScore}
            floor={it.kind === "floor"}
            estimate={it.kind === "estimate"}
            big={big}
          />
          <span className="min-w-0 flex-1">
            <span className={`block font-medium leading-snug ${big ? "text-[19px]" : "text-[16.5px]"}`}>{it.label}</span>
            {v && (
              <span className={`mt-0.5 block text-[13.5px] font-medium ${v.color ? "" : "text-muted"}`} style={{ color: v.color }}>
                {v.text}
              </span>
            )}
            {hasRail && (
              <span className="mt-1 block">
                <Rail animal={railAnimal(it)} frac={frac} floor={it.kind === "floor"} estimate={it.kind === "estimate"} kind={it.points != null ? "sts" : "ali"} size={24} />
              </span>
            )}
          </span>
          <LabelLogo item={it} size={big ? 44 : 38} />
          <svg width="14" height="14" viewBox="0 0 12 12" className="shrink-0 self-start text-ink/40 transition-transform group-open:rotate-180" aria-label="Details">
            <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>

        <div className="space-y-2 border-t border-line px-4 pb-4 pt-3 text-[14.5px] leading-snug">
          {it.examples && <p>{it.examples}</p>}
          {meta && <p className="text-muted">{meta}</p>}
          <Explanation it={it} srcName={src?.name} srcUrl={it.sourceUrl ?? src?.url} />
          {it.basis && (
            <p className="text-muted">
              Zuordnung: {it.basis}
              {it.basisUrl && (
                <>
                  {" "}
                  <a href={it.basisUrl} target="_blank" rel="noreferrer" className={A}>
                    Beleg
                  </a>
                </>
              )}
            </p>
          )}
          {it.note && <p className="text-muted">{it.note}</p>}
          {it.catchUrl && (
            <p className="text-muted">
              Zur Fangmethode:{" "}
              <a href={it.catchUrl} target="_blank" rel="noreferrer" className={A}>
                {host(it.catchUrl)}
              </a>
            </p>
          )}
          {it.confidence !== "high" && (
            <p className="text-[13px] text-muted">
              {it.confidence === "low" ? "Unsicher: Label oder Herkunft auf der Packung nicht eindeutig belegt." : "Teilweise belegt: bitte Packung prüfen."}
            </p>
          )}
          {it.evidence.length > 0 && (
            <p className="text-[13px] text-muted">
              Im Sortiment laut{" "}
              {byHost(it.evidence.slice(0, 4)).map(([h, urls], i) => (
                <span key={h}>
                  {i > 0 && ", "}
                  {urls.length === 1 ? (
                    <a href={urls[0]} target="_blank" rel="noreferrer" className={A}>
                      {h}
                    </a>
                  ) : (
                    <>
                      {h} (
                      {urls.map((u, j) => (
                        <span key={u}>
                          {j > 0 && ", "}
                          <a href={u} target="_blank" rel="noreferrer" className={A}>
                            {j + 1}
                          </a>
                        </span>
                      ))}
                      )
                    </>
                  )}
                </span>
              ))}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

function Explanation({ it, srcName, srcUrl }: { it: ShopItem; srcName?: string; srcUrl?: string | null }) {
  if (it.kind === "none" || (!it.grade && it.points == null && it.aliScore == null)) {
    if (it.fairFish) {
      return (
        <p>
          fair-fish: {it.fairFish.score} von 10 Punkten für diese Fischart und Fangmethode, mit bester Praxis {it.fairFish.best} laut{" "}
          <a href={it.fairFish.url} target="_blank" rel="noreferrer" className={A}>
            fair-fish database
          </a>
          . Nicht vergleichbar mit den Werten für Fleisch, Milch oder Zuchtfisch.
        </p>
      );
    }
    return <p>Für diesen Eintrag gibt es keine Tierwohl-Bewertung.</p>;
  }
  const link = srcName ? (
    srcUrl ? (
      <a href={srcUrl} target="_blank" rel="noreferrer" className={A}>
        {srcName}
      </a>
    ) : (
      srcName
    )
  ) : null;
  if (it.kind === "estimate" && it.points != null) {
    return (
      <p>
        Geschätzter Tierwohl-Wert {welfareScore(it.points)} von 100{it.ratedAs && <> ({it.ratedAs})</>}. Grundlage: {it.points} fehlende Punkte bis
        zur STS-Bestwertung{link && <> laut {link}</>}. Der STS hat dieses Produkt nicht bewertet.
      </p>
    );
  }
  if (!it.grade && it.points != null) {
    return (
      <p>
        {it.kind === "floor" ? "Mindestens " : ""}Tierwohl-Wert {welfareScore(it.points)} von 100{it.ratedAs && <> ({it.ratedAs})</>}. Grundlage:{" "}
        {it.kind === "floor" ? "höchstens " : ""}
        {it.points} fehlende Punkte bis zur STS-Bestwertung
        {link && <> laut {link}</>}.
      </p>
    );
  }
  if (it.aliScore != null && !it.grade) {
    return (
      <p>
        {it.kind === "floor" ? "Mindestens wie " : ""}
        {it.ratedAs ?? it.label}: {it.aliScore} von 10 Punkten im Benchmark von {link}.
      </p>
    );
  }
  const g = GRADE_NAMES[it.grade as Grade];
  return (
    <p>
      {it.kind === "floor" ? "Mindestens " : ""}
      <span className="font-medium" style={{ color: GRADE_TEXT[it.grade as Grade] }}>
        {g}
      </span>
      {it.points != null && (
        <>
          , Tierwohl-Wert {it.kind === "floor" ? "mindestens " : ""}
          {welfareScore(it.points)} von 100 ({it.kind === "floor" ? "höchstens " : ""}
          {it.points} fehlende STS-Punkte)
        </>
      )}
      {it.ratedAs && <> ({it.ratedAs})</>}
      {link && <> laut {link}</>}.
    </p>
  );
}

/** Groups evidence links by host so the same shop is named once. */
function byHost(urls: string[]): [string, string[]][] {
  const m = new Map<string, string[]>();
  for (const u of urls) m.set(host(u), [...(m.get(host(u)) ?? []), u]);
  return [...m];
}

function host(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}
