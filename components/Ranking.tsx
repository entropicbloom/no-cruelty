// The cards of a ranking, shared by the page of one shop and the ranking over all shops.
import { FishSigns } from "./FishSigns";
import { LabelLogo } from "./LabelLogo";
import { Rail } from "./Rail";
import { ScoreBox } from "./ScoreBox";
import { STORE_LOGO } from "./StoreLogos";
import { FISH_QUESTIONS, GRADE_NAMES, SIGN_WORD, GRADE_TEXT, OUR_CALL, catalog, getCategory, getStore, ratedAnimal, welfareScore, type AnimalKey, type Answer, type Category, type Grade, type ShopItem } from "../lib/shop";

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

/** What an estimate assumes, in short (first part of ratedAs). */
const ASSUMED: Record<string, string> = {
  "CH-Gesetzgebung": "Schweizer Gesetz",
  "EU Gesetzgebung": "EU-Gesetz",
  "Weltweit ohne geprüfte Standards": "Land ohne geprüfte Standards",
  "EU-Bio": "EU-Bio",
  "EU Freilandhaltung": "EU-Freiland",
  "EU Bodenhaltung": "EU-Bodenhaltung",
  "BTS + RAUS (CH-Tierwohlprogramm)": "Schweizer Freiland",
};

/** Short verdict under the label name: the Label-Kompass grade, else what kind of value it is. */
function verdict(it: ShopItem): { text: string; color?: string } | null {
  if (it.grade) return { text: `${it.kind === "floor" ? "mindestens " : ""}${GRADE_NAMES[it.grade]}`, color: GRADE_TEXT[it.grade] };
  if (it.kind === "estimate") return { text: `${ASSUMED[it.ratedAs?.split(", ")[0] ?? ""] ?? it.ratedAs}: ${OUR_CALL}` };
  if (it.points != null) return { text: it.kind === "floor" ? "Mindestwert, ältere STS-Punkte" : "ältere STS-Punkte" };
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
export function Items({ items, big, shops }: { items: ShopItem[]; big?: boolean; shops?: boolean }) {
  const runs: ShopItem[][] = [];
  for (const it of items) {
    const last = runs[runs.length - 1];
    if (last && tieKey(last[0]) === tieKey(it)) last.push(it);
    else runs.push([it]);
  }
  const min = big ? 4 : 3;
  return (
    <div className="space-y-2.5">
      {runs.map((run) => (run.length >= min ? <Group key={run[0].id} items={run} big={big} shops={shops} /> : run.map((it) => <Tile key={it.id} item={it} big={big} shops={shops} />)))}
    </div>
  );
}

const CARD = "rounded-2xl border bg-white shadow-[0_1px_0_#cdd4c6]";

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" className={`shrink-0 text-ink/40 transition-transform group-open:rotate-180 ${className ?? ""}`} aria-label="Details">
      <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Box({ it, big }: { it: ShopItem; big?: boolean }) {
  return (
    <ScoreBox
      grade={it.grade}
      points={it.kind === "none" ? null : it.points}
      floor={it.kind === "floor"}
      estimate={it.kind === "estimate"}
      big={big}
    />
  );
}

function Verdict({ it, className = "" }: { it: ShopItem; className?: string }) {
  const v = verdict(it);
  if (!v) return null;
  return (
    <span className={`block text-[13.5px] font-medium ${v.color ? "" : "text-muted"} ${className}`} style={{ color: v.color }}>
      {v.text}
    </span>
  );
}

function ItemRail({ it, animal }: { it: ShopItem; animal: AnimalKey }) {
  if (!hasValue(it)) return null;
  return (
    <span className="mt-1 block">
      <Rail animal={animal} frac={welfareScore(it.points!) / 100} floor={it.kind === "floor"} estimate={it.kind === "estimate"} size={24} />
    </span>
  );
}

function Group({ items, big, shops }: { items: ShopItem[]; big?: boolean; shops?: boolean }) {
  const first = items[0];
  const rated = hasValue(first);
  return (
    <div className={`${CARD} overflow-hidden ${big ? "border-ink/30" : "border-line"}`}>
      {rated && (
        <div className="flex items-center gap-3 border-b border-line p-3">
          <Box it={first} big={big} />
          <span className="min-w-0 flex-1">
            <Verdict it={first} className="text-[15px]" />
            <span className="block text-[13.5px] text-muted">{items.length} Produkte</span>
            <ItemRail it={first} animal={railAnimal(first)} />
          </span>
        </div>
      )}
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.id} id={it.id} className="scroll-mt-6">
            <details className="group">
              <summary className="flex min-h-[46px] cursor-pointer items-center gap-3 px-3.5 py-2">
                {shops && <Shop it={it} />}
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-snug">{it.label}</span>
                  {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : !rated && <Verdict it={it} />}
                </span>
                <LabelLogo item={it} size={26} />
                <Chevron />
              </summary>
              <Body it={it} />
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tile({ item: it, big, shops }: { item: ShopItem; big?: boolean; shops?: boolean }) {
  return (
    <div id={it.id} className="scroll-mt-6">
      <details className={`group ${CARD} ${big ? "border-ink/30" : "border-line"}`}>
        <summary className="flex cursor-pointer items-center gap-3 p-3">
          {!it.fish && <Box it={it} big={big} />}
          <span className="min-w-0 flex-1">
            {shops && <Shop it={it} />}
            <span className={`block font-medium leading-snug ${big ? "text-[19px]" : "text-[16.5px]"}`}>{it.label}</span>
            {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : <Verdict it={it} className="mt-0.5" />}
            <ItemRail it={it} animal={railAnimal(it)} />
          </span>
          <LabelLogo item={it} size={big ? 44 : 38} />
          <Chevron className="self-start" />
        </summary>
        <Body it={it} />
      </details>
    </div>
  );
}

function Body({ it }: { it: ShopItem }) {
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
      {it.fish!.others && (
        <p>
          {it.fish!.others.form} bei {getStore(it.store)?.name}, bei dem die Betäubung vorgeschrieben ist und das Label eine Höchstdichte festlegt:{" "}
          {it.fish!.others.items.map((o, i) => (
            <span key={o.id}>
              {i > 0 && ", "}
              <a href={`#${o.id}`} className={A}>
                {o.name}
              </a>
            </span>
          ))}
          .
        </p>
      )}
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
