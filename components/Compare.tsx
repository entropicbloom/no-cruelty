// The comparison of a product: where the value stands in its narrow kind, one product with a higher one, all of the kind.
import Link from "next/link";
import { AnimalGlyph } from "./Animals";
import { FishSigns } from "./FishSigns";
import { Bands } from "./Rail";
import { ScoreBox } from "./ScoreBox";
import { getStore, type AnimalKey, type StoreId } from "../lib/base";
import { standingText, type Offer, type Standing } from "../lib/compare";
import { LabelLogo, labelLogoFor } from "./LabelLogo";

const ROW = "flex items-center gap-3 border-t border-line px-4 py-3 active:translate-y-px";

export const Arrow = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden className="shrink-0 text-muted">
    <path d="M1 7h13M9 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** One sentence and one line: a thin tick for every value of the others, the animal and a thick one for this product. */
export function Position({ at, store, value, sure, animal, quiet }: { /** its sentence stands above already */ quiet?: boolean; at: Standing; store: StoreId; /** 0 to 100 */ value: number; sure: boolean; animal: AnimalKey }) {
  const size = 28, x = (v: number) => `calc((100% - ${size}px) * ${v / 100} + ${size / 2}px)`;
  return (
    <div className="px-4 pb-3 pt-1">
      {!quiet && <p className="text-[15.5px] leading-snug">{standingText(at, getStore(store)!.name, sure, value)}</p>}
      {at.few && <p className="text-[13.5px] leading-snug text-muted">Zu wenige Werte für einen Vergleich nur mit {at.few}</p>}
      <div className="relative mt-1 h-[46px]" aria-hidden>
        <div className="absolute" style={{ left: `calc((100% - ${size}px) * ${value / 100})`, top: 0 }}>
          <AnimalGlyph animal={animal} size={size} />
        </div>
        <div className="absolute inset-x-[14px] bottom-[7px]">
          <Bands />
        </div>
        {at.values.filter((v) => v !== value).map((v) => (
          <span key={v} className="absolute bottom-[3px] h-[11px] w-[2px] -translate-x-1/2 bg-ink/40" style={{ left: x(v) }} />
        ))}
        <span className="absolute bottom-0 h-[17px] w-[5px] -translate-x-1/2 rounded-full bg-ink" style={{ left: x(value) }} />
      </div>
    </div>
  );
}

/** The pack as it stands on the shelf, else the logo it carries, else nothing. Credit and licence of the photo stand on the product's own card. */
function Look({ offer, small }: { offer: Offer; small?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (offer.img) return <img src={`/products/${offer.img[0]}.webp`} alt={`Packung: ${offer.img[3]}`} width={offer.img[1]} height={offer.img[2]} loading="lazy" className={`${small ? "h-[76px] w-[62px]" : "h-24 w-20"} shrink-0 rounded-md object-contain`} />;
  return labelLogoFor(offer) ? <LabelLogo item={offer} size={small ? 32 : 44} /> : null;
}

/** One product with a clearly higher value, of the same kind in the same shop: what to look for */
export function Suggest({ offer, head = "Höherer Wert", plain, big, signs }: { /** farmed fish: its two signs */ signs?: string; offer: Offer; head?: string | null; /** not below something else in the same card */ plain?: boolean; /** under the field of a scan */ big?: boolean }) {
  return (
    <Link href={offer.href} className={`${ROW} ${plain ? "border-t-0" : ""}`}>
      {offer.p != null && <ScoreBox grade={offer.g} points={offer.p} floor={offer.k === "floor"} big={big} bare={big} />}
      <span className="min-w-0 flex-1">
        {(head || offer.shop) && <span className="block text-[13.5px] leading-snug text-muted">{offer.shop && !big && <span className="font-medium text-ink">Bei {offer.shop}{head && ": "}</span>}{head}{big && <span className="sr-only">, höherer Wert:</span>}</span>}
        <span className={`block leading-snug ${big ? "text-[18px] font-bold leading-[1.15] [hyphens:auto] [overflow-wrap:anywhere]" : "text-[16.5px] font-medium"}`}>{offer.name}</span>
        {offer.of && <span className="block text-[13.5px] leading-snug text-muted">{offer.of}</span>}
        {signs && <FishSigns code={signs} className="mt-0.5" />}
      </span>
      <Look offer={offer} small={big} />
      <Arrow />
    </Link>
  );
}

/** Fish has no value: others for which both rules exist, and right below what that does not say */
export function BothRules({ store, offers, other }: { store: StoreId; offers: Offer[]; /** not the same kind of fish */ other?: boolean }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="px-4 text-[13.5px] leading-snug text-muted">
        Alternative bei {offers[0].shop ?? getStore(store)!.name}
        {other && ", anderer Fisch"}
      </p>
      {offers.map((o, i) => (
        <Suggest key={o.href} offer={{ ...o, shop: undefined }} head={null} plain={i === 0} signs="++" />
      ))}
      <p className="px-4 pb-3 text-[13.5px] leading-snug text-muted">Das sind Vorschriften. Ob der Betrieb sie einhält, wissen wir nicht.</p>
    </div>
  );
}

/** «Zur Liste Salami bei Migros» */
export function AllOf({ store, view, name, plain }: { store: StoreId; view: string; name: string; plain?: boolean }) {
  return (
    <Link href={`/${store}/${view}`} className={`${ROW} text-[15px] ${plain ? "border-t-0" : ""}`}>
      <span className="flex-1">
        Zur Liste {name} bei {getStore(store)?.name}
      </span>
      <Arrow />
    </Link>
  );
}
