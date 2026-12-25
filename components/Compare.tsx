// The comparison on an opened card and under a scan: where the value stands in its narrow kind, one product with a higher one, all of the kind.
import Link from "next/link";
import { AnimalGlyph } from "./Animals";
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
export function Position({ at, store, value, sure, animal }: { at: Standing; store: StoreId; /** 0 to 100 */ value: number; sure: boolean; animal: AnimalKey }) {
  const size = 28, x = (v: number) => `calc((100% - ${size}px) * ${v / 100} + ${size / 2}px)`;
  return (
    <div className="border-t border-line px-4 pb-3 pt-3">
      <p className="text-[15.5px] leading-snug">{standingText(at, getStore(store)!.name, sure, value)}</p>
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
  return labelLogoFor(offer) ? <LabelLogo item={offer} size={44} /> : null;
}

/** One product with a clearly higher value, of the same kind in the same shop: what to look for */
export function Suggest({ offer, head = "Höherer Wert", plain }: { offer: Offer; head?: string | null; /** not below something else in the same card */ plain?: boolean }) {
  return (
    <Link href={offer.href} className={`${ROW} ${plain ? "border-t-0" : ""}`}>
      {offer.p != null && <ScoreBox grade={offer.g} points={offer.p} floor={offer.k === "floor"} />}
      <span className="min-w-0 flex-1">
        {(head || offer.shop) && <span className="block text-[13.5px] leading-snug text-muted">{offer.shop && <span className="font-medium text-ink">Bei {offer.shop}{head && ": "}</span>}{head}</span>}
        <span className="block text-[16.5px] font-medium leading-snug">{offer.name}</span>
        {offer.of && <span className="block text-[13.5px] leading-snug text-muted">{offer.of}</span>}
      </span>
      <Look offer={offer} />
      <Arrow />
    </Link>
  );
}

/** «Alternative bei Coop»: the word that says it is another product */
const Alternative = ({ offer }: { offer: Offer }) => (
  <span className="font-semibold text-alt">
    Alternative{offer.shop && ` bei ${offer.shop}`}
    <span className="sr-only">, höherer Wert: </span>
  </span>
);

/** Under a scan: this product on the left, the alternative on the right. Each leads to its card, where reasons and sources stand. */
export function SideBySide({ offer, href, box, name, children }: { offer: Offer; /** card of the scanned one */ href: string; /** value of the scanned one */ box: React.ReactNode; name: string; /** small lines below its name */ children?: React.ReactNode }) {
  const side = "flex min-w-0 flex-1 flex-col gap-2 p-3 [hyphens:auto] [overflow-wrap:anywhere]", title = "text-[16.5px] font-medium leading-snug";
  return (
    <div className="flex" lang="de">
      <Link href={href} className={`${side} active:translate-y-px`}>
        <span className="text-[13.5px] leading-snug text-muted">Dieses Produkt</span>
        <span className="flex h-[76px] items-start">{box}</span>
        <span>
          <span className={title}>
            {name}{" "}
            <span className="inline-block align-[-1px]">
              <Arrow />
            </span>
          </span>
          {children}
          <span className="sr-only">, Begründung und Quellen</span>
        </span>
      </Link>
      <Link href={offer.href} className={`${side} border-l border-line bg-altbg active:translate-y-px`}>
        <span className="text-[13.5px] leading-snug">
          <Alternative offer={offer} />
        </span>
        <span className="flex h-[76px] items-start justify-between gap-2">
          <ScoreBox grade={offer.g} points={offer.p} floor={offer.k === "floor"} big bare />
          <Look offer={offer} small />
        </span>
        <span>
          <span className={title}>
            {offer.name}{" "}
            <span className="inline-block align-[-1px]">
              <Arrow />
            </span>
          </span>
          {offer.of && <span className="block text-[13.5px] leading-snug text-muted">{offer.of}</span>}
        </span>
      </Link>
    </div>
  );
}

/** Farmed fish has no value: others for which both rules exist, and right below what that does not say */
export function BothRules({ form, offers }: { form?: string; offers: Offer[] }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="px-4 text-[13.5px] leading-snug text-muted">
        {form ?? "Der gleiche Fisch"}, Betäubung vorgeschrieben und Höchstdichte im Label:
      </p>
      {offers.map((o, i) => (
        <Suggest key={o.href} offer={o} head={null} plain={i === 0} />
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
