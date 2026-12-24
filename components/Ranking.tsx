// The cards of a ranking, shared by the page of one shop and the ranking over all shops.
import { FishSigns } from "./FishSigns";
import { LabelLogo } from "./LabelLogo";
import { AllOf, Position, Suggest } from "./Compare";
import { ScoreBox } from "./ScoreBox";
import { STORE_LOGO } from "./StoreLogos";
import { FISH_QUESTIONS, GRADE_NAMES, SIGN_WORD, GRADE_TEXT, OUR_CALL, catalog, getStore, ratedAnimal, welfareScore, type AnimalKey, type Answer, type Grade, type ShopItem } from "../lib/shop";
import { compared, photoOf } from "../lib/offers";

const sourceById = new Map(catalog.sources.map((s) => [s.id, s]));
export const A = "underline decoration-line underline-offset-2 hover:decoration-ink";

/** The shop's logo, only where products of several shops stand together */
function Shop({ it }: { it: ShopItem }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={STORE_LOGO[it.store]} alt={getStore(it.store)?.name} className="h-[18px] w-12 shrink-0 object-contain object-left" />;
}

function kindLine(it: ShopItem): string | null {
  switch (it.kind) {
    case "fish":
      return null;
    case "estimate":
      return it.ratedAs ? `${it.assigned ? "zugeordnet" : "geschätzt"} nach ${it.ratedAs}` : null;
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

/** For derived ratings the rail shows the animal the rating comes from (e.g. a beef Landjäger shows a cow). */
const railAnimal = (it: ShopItem): AnimalKey => ratedAnimal(it.category, it.ratedAs, it.kind); // on a sort page the item may come from another category

/** The one line under a name: only what the number alone would hide. Grade, year and basis stand behind «Warum dieser Wert?». */
function verdict(it: ShopItem): { text: string } | null {
  if (it.kind === "estimate") return { text: OUR_CALL };
  if (it.points != null && it.kind === "floor") return { text: "Mindestwert" };
  if (it.catch) return { text: `Fang: ${it.catch}${it.fairFish ? ` (fair-fish: ${it.fairFish.score} von 10)` : ""}` };
  return null;
}

/** Same box and same verdict: such products share one card (farmed fish with a line of signs each; wild fish and unrated products have no box at all). */
function tieKey(it: ShopItem): string {
  if (it.fish) return "fish";
  if (!hasValue(it)) return "none";
  return [it.kind === "floor", it.kind === "estimate", welfareScore(it.points!), verdict(it)?.text].join("|");
}

const hasValue = (it: ShopItem) => it.kind !== "none" && it.points != null;

/** A section of the ranking: three or more products in a row with the same value become one card with a line per product. */
interface Look {
  big?: boolean;
  shops?: boolean;
  /** id of the page: no link to itself */ page?: string;
}
export function Items({ items, big, shops, page }: Look & { items: ShopItem[] }) {
  const runs: ShopItem[][] = [];
  for (const it of items) {
    const last = runs[runs.length - 1];
    if (last && tieKey(last[0]) === tieKey(it)) last.push(it);
    else runs.push([it]);
  }
  const min = big ? 4 : 3;
  return (
    <div className="space-y-2.5">
      {runs.map((run) => (run.length >= min ? <Group key={run[0].id} items={run} big={big} shops={shops} page={page} /> : run.map((it) => <Tile key={it.id} item={it} big={big} shops={shops} page={page} />)))}
    </div>
  );
}

const CARD = "rounded-2xl border bg-white shadow-[0_1px_0_#cdd4c6]";

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" className={`shrink-0 text-ink/40 transition-transform ${className ?? "group-open/card:rotate-180"}`} aria-label="Details">
      <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Box({ it, opens }: { it: ShopItem; opens?: boolean }) {
  return (
    <ScoreBox
      grade={it.grade}
      points={it.kind === "none" ? null : it.points}
      floor={it.kind === "floor"}
      estimate={it.kind === "estimate"}
      opens={opens}
    />
  );
}

function Verdict({ it, className = "" }: { it: ShopItem; className?: string }) {
  const v = verdict(it);
  if (!v) return null;
  return (
    <span className={`block text-[13.5px] leading-snug text-muted ${className}`}>{v.text}</span>
  );
}

function Group({ items, big, shops, page }: Look & { items: ShopItem[] }) {
  const first = items[0];
  const rated = hasValue(first);
  return (
    <div className={`${CARD} overflow-hidden ${big ? "border-ink/30" : "border-line"}`}>
      {rated && (
        <div className="flex items-center gap-3 border-b border-line p-3">
          <Box it={first} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] text-muted">{items.length} Produkte</span>
            <Verdict it={first} />
          </span>
        </div>
      )}
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.id} id={it.id} className="scroll-mt-6">
            <details className="group/card">
              <summary className="flex min-h-[46px] cursor-pointer items-center gap-3 px-3.5 py-2">
                {shops && <Shop it={it} />}
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-snug">{it.label}</span>
                  {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : !rated && <Verdict it={it} />}
                </span>
                <LabelLogo item={it} size={26} />
                <Chevron />
              </summary>
              <Body it={it} page={page} />
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tile({ item: it, big, shops, page }: Look & { item: ShopItem }) {
  return (
    <div id={it.id} className="scroll-mt-6">
      <details className={`group/card ${CARD} ${big ? "border-ink/30" : "border-line"}`}>
        <summary className="flex cursor-pointer items-center gap-3 p-3">
          {!it.fish && <Box it={it} opens />}
          <span className="min-w-0 flex-1">
            {shops && <Shop it={it} />}
            <span className={`block font-medium leading-snug text-[16.5px] group-open/card:text-[19px]`}>{it.label}</span>
            {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : <Verdict it={it} className="mt-0.5" />}
          </span>
          <LabelLogo item={it} size={big ? 44 : 38} />
          <Chevron />
        </summary>
        <Body it={it} page={page} />
      </details>
    </div>
  );
}

/** What an opened card shows: the comparison, one product with a higher value, all of the kind; the reasons folded once more. */
function Body({ it, page }: { it: ShopItem; page?: string }) {
  const { at, offer } = compared(it);
  const others = it.fish?.others;
  if (!at && !others) return <Reasons it={it} />;
  return (
    <>
      {at && (
        <div className="border-t border-line pt-3">
          <Position at={at} store={it.store} value={welfareScore(it.points!)} sure={it.kind !== "floor" && it.kind !== "estimate"} animal={railAnimal(it)} />
        </div>
      )}
      {offer && <Suggest offer={offer} />}
      {others?.items.map((o) => <Suggest key={o.id} offer={{ href: `#${o.id}`, name: o.name, label: o.name, img: photoOf(o.id) }} head={`${others.form}: Betäubung vorgeschrieben, Höchstdichte im Label`} />)}
      {others && <p className="px-4 pb-3 text-[13.5px] leading-snug text-muted">Das sind Vorschriften. Ob der Betrieb sie einhält, wissen wir nicht.</p>}
      {at && at.view !== page && <AllOf store={it.store} view={at.view} name={at.name} />}
      <details className="group/why border-t border-line">
        <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-[15px] text-muted">
          {it.fish ? "Warum diese Zeichen?" : "Warum dieser Wert?"}
          <Chevron className="group-open/why:rotate-180" />
        </summary>
        <Reasons it={it} />
      </details>
    </>
  );
}

function Reasons({ it }: { it: ShopItem }) {
  const src = it.sourceId ? sourceById.get(it.sourceId) : undefined;
  const meta = [it.origin, kindLine(it)].filter(Boolean).join(", ");
  return (
    <div className="flow-root space-y-2 border-t border-line px-4 pb-4 pt-3 text-[14.5px] leading-snug">
      {it.image && (
        <figure className="float-right ml-3 mb-1 w-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/products/${it.image.ean}.webp`}
            alt={`Packung: ${it.image.name}`}
            width={it.image.w}
            height={it.image.h}
            loading="lazy"
            className="h-auto w-full rounded-md"
          />
          <figcaption className="mt-1 text-[11px] leading-tight text-muted">
            Foto:{" "}
            <a href={`https://world.openfoodfacts.org/product/${it.image.ean}`} target="_blank" rel="noreferrer" className={A}>
              Open Food Facts
            </a>
            ,{" "}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.de" target="_blank" rel="noreferrer" className={A}>
              CC BY-SA
            </a>
          </figcaption>
        </figure>
      )}
      {it.examples && !it.links?.length && <p>{it.examples}</p>}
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
          {it.confidence === "low" ? "Unsicher: Label oder Herkunft auf der Packung nicht eindeutig belegt." : "Label oder Herkunft sind nicht für alle Artikel belegt: bitte auf der Packung prüfen."}
        </p>
      )}
      {it.links && it.links.length > 0 && (
        <p>
          Bei {getStore(it.store)?.name}:{" "}
          {it.links.map((l, i) => (
            <span key={l.url}>
              {i > 0 && ", "}
              <a href={l.url} target="_blank" rel="noreferrer" className={A}>
                {l.name}
              </a>
            </span>
          ))}
        </p>
      )}
      {it.evidence.length > 0 && (
        <p className="text-[13px] text-muted">
          {it.links?.length ? "Belege: " : "Im Sortiment laut "}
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
  );
}

/** Farmed fish: both questions with answer, rule and source. The rules are proven, not what happens on the farm. */
function Farmed({ it, srcName, srcUrl }: { it: ShopItem; srcName?: string; srcUrl?: string | null }) {
  return (
    <>
      {[it.fish!.stunning, it.fish!.density].map((parts, i) => (
        <p key={i}>
          <span className="block font-medium">
            {FISH_QUESTIONS[i].ask} {SIGN_WORD[it.fish!.code[i] as Answer].replace(/^./, (c) => c.toUpperCase())}.
          </span>
          {parts.map((p) => (
            <span key={p.text}>
              {p.text}{" "}
              {p.url && (
                <a href={p.url} target="_blank" rel="noreferrer" className={`text-muted ${A}`}>
                  Quelle: {host(p.url)}
                </a>
              )}{" "}
            </span>
          ))}
        </p>
      ))}
      <p className="text-muted">Das sind Vorschriften, Stand Dezember 2026. Ob der Betrieb sie einhält, wissen wir nicht.</p>
      {it.aliScore != null && (
        <p className="text-muted">
          <a href={srcUrl ?? undefined} target="_blank" rel="noreferrer" className={A}>
            {srcName}
          </a>
          : {it.aliScore} von 10 Punkten für {it.ratedAs}
          {it.ratedAs === "ASC" ? ", nach dem neuen Standard, der erst ab Mai 2028 für alle Betriebe gilt." : "."}
        </p>
      )}
    </>
  );
}

function Explanation({ it, srcName, srcUrl }: { it: ShopItem; srcName?: string; srcUrl?: string | null }) {
  if (it.fish) return <Farmed it={it} srcName={srcName} srcUrl={srcUrl} />;
  if (it.kind === "none" || (!it.grade && it.points == null)) {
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
    return it.kind === "plant" ? null : <p>Für diesen Eintrag gibt es keine Tierwohl-Bewertung.</p>;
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
        {it.assigned ? "Von uns zugeordneter" : "Geschätzter"} Tierwohl-Wert {welfareScore(it.points)} von 100{it.ratedAs && <> ({it.ratedAs})</>}. Grundlage: {it.points} fehlende Punkte bis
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
