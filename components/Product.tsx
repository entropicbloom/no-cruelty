"use client";

// The one place for a product: value and one alternative at a glance, comparison and reasons behind «Mehr zu diesem Produkt».
// The same after a scan and on the page every list and the search lead to (app/produkt). User, 2027-01-02.
import { useState } from "react";
import gear from "@/data/gear.json";
import type { ScanProduct } from "@/lib/products";
import type { Against } from "../lib/against";
import { pageOf, shownStanding, standingText } from "../lib/compare";
import { OUR_CALL, getStore, getView, ratedAnimal, titleOf, welfareScore, type AnimalKey, type StoreId } from "../lib/base";
import { isFish } from "../lib/fish";
import { useProduct } from "../lib/useProduct";
import { A, Chevron } from "./Chevron";
import { AllOf, BothRules, Position, Suggest } from "./Compare";
import { onField } from "./Field";
import { FishSigns } from "./FishSigns";
import { LabelLogo, labelLogoFor } from "./LabelLogo";
import { Reasons, type Why } from "./Reasons";
import ResultField from "./ResultField";
import { ScoreBox } from "./ScoreBox";

export const NO_FACTS = "Zucht oder Fang: keine Angaben";
export const MINIMUM = "Mindestwert, kann höher sein";
export const firstWord = (s: string) => s.toLowerCase().split(/[\s-]/)[0];

export const animalOf = (p: ScanProduct): AnimalKey => (isFish(p) ? "fish" : p.k === "plant" ? "cow" : ratedAnimal(p.c, p.sp, p.k));

/** Under the name on the field: what the number alone would hide (the same words as on the cards) */
function Facts({ p, article, chosen }: { p: ScanProduct; article: string; chosen?: StoreId | null }) {
  const floor = p.k === "floor";
  const value = p.k === "none" ? null : p.p ?? null;
  const word = p.k === "estimate" ? OUR_CALL : p.k === "plant" ? "Ohne tierische Zutaten" : p.w ? (p.w === "-" ? "Wildfang, kein Tierwohl-Wert" : `Wildfang: ${p.w}`) : p.f ? null : isFish(p) ? NO_FACTS : value == null ? "Kein Tierwohl-Wert" : floor ? MINIMUM : null;
  const shop = p.s !== chosen && getStore(p.s)?.name;
  const entry = firstWord(titleOf(article, p.l)) !== firstWord(p.l) ? p.l : null;
  const logo = labelLogoFor({ label: p.l });
  if (!word && !shop && !entry && !logo && !p.f && !p.gone) return null;
  const line = `text-[15px] font-medium leading-snug ${onField(animalOf(p))}`;
  return (
    <>
      {entry && <p className={line}>{entry}</p>}
      {(word || shop) && <p className={line}>{[word, shop].filter(Boolean).join(", ")}</p>}
      {p.f && <span className="rounded-xl bg-white px-3 py-1.5"><FishSigns code={p.f} /></span>}
      {logo && (
        <span className="rounded-xl bg-white p-1.5">
          <LabelLogo item={{ label: p.l }} size={38} />
        </span>
      )}
      {p.gone && (
        <details className="max-w-full rounded-xl bg-white px-3 py-2 text-[14px] text-ink">
          <summary className="cursor-pointer underline decoration-line underline-offset-2">Zurzeit nicht online gefunden</summary>
          <p className="mt-1 leading-snug">
            {value != null && p.r && `Bewertet als ${p.r}. `}
            {p.t}
            {p.u && (
              <>
                {" "}
                <a href={p.u} target="_blank" rel="noreferrer" className={A}>
                  Quelle
                </a>
              </>
            )}
          </p>
        </details>
      )}
    </>
  );
}

export default function ProductView({ p, article, chosen, at, offer, others, why, back }: Against & { p: ScanProduct; /** the name on the pack */ article: string; /** the shop named already */ chosen?: StoreId | null; /** known already, else loaded when it is opened */ why?: Why; /** on its own page */ back?: { href: string; label: string } }) {
  // what is no longer sold is not among those compared: it cannot be the best of them
  const shown = shownStanding(at, offer), sure = p.k !== "floor" && p.k !== "estimate" && !p.gone;
  const pair = !!offer && offer.p != null && p.p != null && !p.gone;
  const shop = getStore(p.s)!.name, said = shown && !offer && standingText(shown, shop, sure, welfareScore(p.p!));
  const view = at?.view ?? pageOf(p, article);
  const catching = p.x && gear[p.x as keyof typeof gear];
  return (
    <>
      <ResultField
        back={back}
        animal={animalOf(p)}
        kicker={pair ? "Dieses Produkt" : undefined}
        title={titleOf(article, p.l)}
        value={isFish(p) || p.k === "plant" ? undefined : <ScoreBox grade={p.g} points={p.k === "none" ? null : p.p} floor={p.k === "floor"} estimate={p.k === "estimate"} huge />}
      >
        <Facts p={p} article={article} chosen={chosen} />
      </ResultField>
      <div className="empty:hidden [&>*:first-child]:border-t-0">
        {offer && (pair ? <Suggest offer={offer} big head={`Alternative bei ${offer.shop ?? shop}`} plain /> : <Suggest offer={offer} />)}
        {others && <BothRules store={p.s} {...others} />}
        {/* no alternative: say how it stands instead */}
        {said && <p className="px-4 py-3 text-[16.5px] font-medium leading-snug">{said}</p>}
        {catching && (
          <p className="border-t border-line px-4 py-3 text-[15px] leading-snug">
            {catching.text}{" "}
            <a href={catching.url} target="_blank" rel="noreferrer" className={`text-[13px] text-muted ${A}`}>
              Quelle: fishcount
            </a>
          </p>
        )}
        {/* the others, should the alternative be sold out; on its own page the button at the top leads there */}
        {!back && !p.gone && <AllOf store={p.s} view={view} name={getView(view)!.name} />}
        {!p.gone && <More p={p} why={why} unfolded={!!back}>{shown && <Position at={shown} store={p.s} value={welfareScore(p.p!)} sure={sure} animal={ratedAnimal(p.c, p.sp, p.k)} quiet={!!said} />}</More>}
      </div>
    </>
  );
}

const HEAD = "px-4 text-[15px] font-medium text-muted";

/** Folded: first the short part, the comparison, then the long one, the reasons (user, 2027-01-02) */
function More({ p, why: known, unfolded = false, children }: { /** coming from a list one has time to read, after a scan one stands in the shop (user, 2027-01-02) */ unfolded?: boolean; p: ScanProduct; why?: Why; /** the line with all values */ children: React.ReactNode }) {
  const [open, setOpen] = useState(unfolded);
  const loaded = useProduct(open && !known ? p.id : null);
  const why = known ?? (loaded && loaded !== "failed" ? loaded : undefined);
  return (
    <details open={open} className="group/more border-t border-line" onToggle={(e) => e.target === e.currentTarget && setOpen(e.currentTarget.open)}>
      <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 px-4 py-3 text-[16px] font-medium">
        Mehr zu diesem Produkt
        <Chevron className="group-open/more:rotate-180" />
      </summary>
      {children && <h3 className={`${HEAD} pt-1`}>Im Vergleich</h3>}
      {children}
      <div className={`pb-4 ${children ? "border-t border-line pt-4" : "pt-1"}`}>
        <h3 className={`${HEAD} mb-1.5`}>{p.f ? "Warum diese Zeichen" : p.p != null && p.k !== "none" ? "Warum dieser Wert" : "Angaben und Quellen"}</h3>
        <div className="px-4">{why ? <Reasons {...why} /> : loaded === "failed" ? <p className="text-[14.5px] text-muted">Dafür braucht es eine Verbindung.</p> : <p className="min-h-[120px]" />}</div>
      </div>
    </details>
  );
}
