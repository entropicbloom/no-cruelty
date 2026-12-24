"use client";

// A card of a ranking: its head comes with the page, the rest is drawn when it is opened (lists have up to a hundred of them).
import { useEffect, useRef, useState } from "react";
import { A, Chevron } from "./Chevron";
import { AllOf, BothRules, Position, Suggest } from "./Compare";
import { FISH_QUESTIONS, GRADE_NAMES, GRADE_TEXT, SIGN_WORD, getStore, welfareScore, type AnimalKey, type Answer, type Grade, type ShopItem } from "../lib/base";
import { shownStanding, type Offer, type Standing } from "../lib/compare";

interface Data {
  it: ShopItem;
  at: Standing | null;
  offer: Offer | null;
  /** farmed fish */ others?: Offer[];
  /** id of the page: no link to itself */ page?: string;
  src?: { name: string; url: string };
  animal: AnimalKey;
}

export function Fold({ className = "", children, ...data }: Data & { className?: string; /** the summary */ children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDetailsElement>(null);
  // opened before the script was there
  useEffect(() => {
    if (ref.current?.open) setOpen(true);
  }, []);
  return (
    <details ref={ref} className={`group/card ${className}`} onToggle={(e) => e.target === e.currentTarget && setOpen(e.currentTarget.open)}>
      {children}
      {open && <Body {...data} />}
    </details>
  );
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

/** What an opened card shows: one product with a higher value, the comparison, all of the kind; the reasons folded once more. */
function Body({ it, at, offer, others, page, src, animal }: Data) {
  if (!at && !others && !offer) return <Reasons it={it} src={src} />;
  const own = getStore(it.store)!.name, shown = shownStanding(at, offer);
  return (
    <>
      {offer && <Suggest offer={offer} own={own} />}
      {others && <BothRules form={it.fish!.others!.form} offers={others} own={own} />}
      {shown && <Position at={shown} store={it.store} value={welfareScore(it.points!)} sure={it.kind !== "floor" && it.kind !== "estimate"} animal={animal} />}
      {at && at.view !== page && <AllOf store={it.store} view={at.view} name={at.name} />}
      <details className="group/why border-t border-line">
        <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-[15px] text-muted">
          {it.fish ? "Warum diese Zeichen?" : "Warum dieser Wert?"}
          <Chevron className="group-open/why:rotate-180" />
        </summary>
        <Reasons it={it} src={src} />
      </details>
    </>
  );
}

function Reasons({ it, src }: { it: ShopItem; src: Data["src"] }) {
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
          {welfareScore(it.points)} von 100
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
