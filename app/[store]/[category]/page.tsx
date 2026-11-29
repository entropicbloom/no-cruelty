import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryGlyph } from "../../../components/Animals";
import BackLink from "../../../components/BackLink";
import { Rail } from "../../../components/Rail";
import {
  CATEGORIES,
  GRADE_TEXT,
  GRADE_NAMES,
  STORES,
  catalog,
  getCategory,
  getStore,
  itemsFor,
  rank,
  type AnimalKey,
  type Category,
  type Grade,
  type ShopItem,
} from "../../../lib/shop";

export const dynamicParams = false;
export function generateStaticParams() {
  return STORES.flatMap((s) => CATEGORIES.map((c) => ({ store: s.id, category: c.id })));
}
export function generateMetadata({ params }: { params: { store: string; category: string } }) {
  return { title: `${getCategory(params.category)?.name} bei ${getStore(params.store)?.name} · Tierwohl im Laden` };
}

const sourceById = new Map(catalog.sources.map((s) => [s.id, s]));

export default function RankingPage({ params }: { params: { store: string; category: string } }) {
  const store = getStore(params.store);
  const cat = getCategory(params.category);
  if (!store || !cat) notFound();

  const items = rank(itemsFor(store.id, cat.id));
  // One list for everything with STS points (Label-Kompass and older STS points), best first.
  const sts = items.filter((i) => i.kind !== "none" && i.points != null);
  const ali = items.filter((i) => i.kind !== "none" && i.points == null && i.aliScore != null);
  const unrated = items.filter((i) => i.kind === "none" || (i.points == null && i.aliScore == null));
  const note = catalog.categoryNotes[cat.id];
  const usedSources = [...new Set(items.map((i) => i.sourceId).filter(Boolean))] as string[];

  return (
    <main className="mx-auto w-full max-w-md px-6 pb-16 pt-4">
      <BackLink href={`/${store.id}`}>{store.name}</BackLink>

      <header className="mt-3 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-semibold leading-none tracking-[-0.02em]">{cat.name}</h1>
          <p className="mt-2 text-[15px] text-muted">
            {items.length === 1 ? "1 Label" : `${items.length} Labels und Marken`} bei {store.name}
          </p>
        </div>
        <CategoryGlyph animal={cat.animal} product={cat.product} size={64} />
      </header>

      {note && <p className="mt-5 border-l-2 border-ink/30 pl-3 text-[15px] leading-snug text-muted">{note}</p>}

      {items.length === 0 && (
        <p className="mt-10 text-[16px] text-muted">
          Für diese Produktgruppe haben wir bei {store.name} noch keine Labels erfasst.
        </p>
      )}

      {sts.length > 0 && (
        <section className="mt-6">
          <Legend />
          <ul className="divide-y divide-line">
            {sts.map((it) => (
              <Row key={it.id} item={it} cat={cat} />
            ))}
          </ul>
        </section>
      )}

      {ali.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Zuchtfisch nach Zertifikat</h2>
          <p className="mt-1 text-[14px] leading-snug text-muted">
            Bewertet wird, wie viel Tierwohl die Richtlinien eines Zertifikats verlangen (Aquatic Life Institute, 0 bis 10
            Punkte). Mehr Punkte, weiter links.
          </p>
          <ul className="mt-1 divide-y divide-line">
            {ali.map((it) => (
              <Row key={it.id} item={it} cat={cat} />
            ))}
          </ul>
        </section>
      )}

      {unrated.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-muted">Ohne Tierwohl-Bewertung</h2>
          <ul className="mt-1 divide-y divide-line">
            {unrated.map((it) => (
              <Row key={it.id} item={it} cat={cat} />
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-12 space-y-2 text-[13px] leading-relaxed text-muted">
        <p>
          Bewertet werden die Vorgaben eines Labels, nicht einzelne Betriebe oder Produkte. Sortiment Stand{" "}
          {new Date(catalog.generated).toLocaleDateString("de-CH")}, kann je nach Filiale abweichen.
        </p>
        {usedSources.length > 0 && (
          <p>
            Quellen:{" "}
            {usedSources.map((id, i) => {
              const s = sourceById.get(id);
              return s ? (
                <span key={id}>
                  {i > 0 && ", "}
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
                    {s.name}
                  </a>
                </span>
              ) : null;
            })}
            .{" "}
            <Link href="/quellen" className="underline decoration-line underline-offset-2 hover:decoration-ink">
              Wie das Ranking entsteht
            </Link>
          </p>
        )}
      </footer>
    </main>
  );
}

function Legend() {
  return (
    <div className="flex justify-between border-b border-line pb-2 text-[12px] text-muted">
      <span>STS-Bestwertung, 0 Punkte</span>
      <span>Gesetz oder weniger</span>
    </div>
  );
}

function kindLine(it: ShopItem): string | null {
  switch (it.kind) {
    case "mapped":
      return it.ratedAs ? `bewertet als ${it.ratedAs}` : null;
    case "derived":
      return it.ratedAs ? `abgeleitet von ${it.ratedAs}` : "abgeleitet";
    case "floor":
      // "mind." already precedes the grade; without a grade say it here
      return it.ratedAs ? (it.grade ? it.ratedAs : `mindestens ${it.ratedAs}`) : null;
    default:
      return it.ratedAs && it.ratedAs !== it.label ? it.ratedAs : null;
  }
}

const SPECIES_ANIMAL: Record<string, AnimalKey> = { Rind: "cow", Kalb: "calf", Schwein: "pig", Poulet: "hen", Truthahn: "turkey", Lamm: "sheep" };

/** For derived ratings the rail shows the animal the rating comes from (e.g. a beef Landjäger shows a cow). */
function railAnimal(it: ShopItem, cat: Category): AnimalKey {
  const species = it.ratedAs?.split(", ").find((part) => part in SPECIES_ANIMAL);
  return (cat.id === "charcuterie" && species && SPECIES_ANIMAL[species]) || cat.animal;
}

function Row({ item: it, cat }: { item: ShopItem; cat: Category }) {
  const src = it.sourceId ? sourceById.get(it.sourceId) : undefined;
  const hasRail = it.kind !== "none" && (it.points != null || it.aliScore != null);
  const frac = it.points != null ? it.points / catalog.pointsMax : it.aliScore != null ? (10 - it.aliScore) / 10 : 0;
  const value = it.points != null ? `${it.points}` : it.aliScore != null ? `${it.aliScore}` : null;
  const meta = [it.origin, kindLine(it)].filter(Boolean).join(", ");

  return (
    <li id={it.id} className="scroll-mt-6">
      <details className="group">
        <summary className="cursor-pointer py-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[18px] font-medium leading-snug">{it.label}</span>
            <span className="flex shrink-0 items-baseline gap-2 text-[15px] tabular-nums text-muted">
              {value && (
                <span>
                  {it.kind === "floor" ? "≤ " : ""}
                  {value}
                  <span className="text-[12px]"> {it.points != null ? "Pkt." : "/10"}</span>
                </span>
              )}
              <svg width="12" height="12" viewBox="0 0 12 12" className="self-center text-ink/40 transition-transform group-open:rotate-180" aria-label="Details">
                <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          {it.examples && <p className="mt-0.5 text-[14px] leading-snug">{it.examples}</p>}
          <p className="mt-0.5 text-[13px] leading-snug text-muted">
            {it.grade && (
              <span className="font-medium" style={{ color: GRADE_TEXT[it.grade] }}>
                {it.kind === "floor" ? "mind. " : ""}
                {GRADE_NAMES[it.grade]}
                {meta ? ", " : ""}
              </span>
            )}
            {meta}
          </p>
          {hasRail && (
            <div className="mt-2">
              <Rail animal={railAnimal(it, cat)} frac={frac} floor={it.kind === "floor"} kind={it.points != null ? "sts" : "ali"} />
            </div>
          )}
        </summary>

        <div className="mb-5 space-y-2.5 border-l-2 border-ink/20 pl-3 text-[15px] leading-snug">
          <Explanation it={it} srcName={src?.name} srcUrl={it.sourceUrl ?? src?.url} />
          {it.basis && (
            <p className="text-muted">
              Zuordnung: {it.basis}
              {it.basisUrl && (
                <>
                  {" "}
                  <a href={it.basisUrl} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
                    Beleg
                  </a>
                </>
              )}
            </p>
          )}
          {it.note && <p className="text-muted">{it.note}</p>}
          {it.confidence !== "high" && (
            <p className="text-[13px] text-muted">
              {it.confidence === "low"
                ? "Unsicher: Label oder Herkunft auf der Packung nicht eindeutig belegt."
                : "Teilweise belegt: bitte Packung prüfen."}
            </p>
          )}
          {it.evidence.length > 0 && (
            <p className="text-[13px] text-muted">
              Im Sortiment laut{" "}
              {byHost(it.evidence.slice(0, 4)).map(([h, urls], i) => (
                <span key={h}>
                  {i > 0 && ", "}
                  {urls.length === 1 ? (
                    <a href={urls[0]} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
                      {h}
                    </a>
                  ) : (
                    <>
                      {h} (
                      {urls.map((u, j) => (
                        <span key={u}>
                          {j > 0 && ", "}
                          <a href={u} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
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
    return <p>Für diesen Eintrag gibt es keine Tierwohl-Bewertung.</p>;
  }
  const link = srcName ? (
    srcUrl ? (
      <a href={srcUrl} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-ink">
        {srcName}
      </a>
    ) : (
      srcName
    )
  ) : null;
  if (!it.grade && it.points != null) {
    return (
      <p>
        {it.kind === "floor" ? "Höchstens " : ""}
        {it.points} Punkte bis zur STS-Bestwertung{it.ratedAs && <> ({it.ratedAs})</>}
        {link && <> laut {link}</>}.
      </p>
    );
  }
  if (it.aliScore != null && !it.grade) {
    return (
      <p>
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
      {it.points != null && <>, {it.points} Punkte bis zur Bestwertung</>}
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
