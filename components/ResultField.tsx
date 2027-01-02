// The field at the top of a scan result: name, one large animal, the value.
import { FIELD, type AnimalKey } from "../lib/base";
import { BigAnimal } from "./BigAnimals";
import { Back, BLEED, onField } from "./Field";

export const FIELD_BOX = `result-field ${BLEED} relative flex flex-col overflow-hidden px-6 pb-5 pt-5 lg:mx-0 lg:rounded-3xl`;

/** A long name gets smaller type, so that it stays a few lines */
const size = (s: string) => (s.length > 60 ? "text-[24px] leading-[1.05]" : s.length > 28 ? "text-[30px] leading-[1.02]" : "text-[38px] leading-[0.96]");

export default function ResultField({
  animal,
  title,
  back,
  kicker,
  value,
  children,
}: {
  animal: AnimalKey;
  title: React.ReactNode & {};
  /** on the page of a product: the way back, and its name is the title of the page */ back?: { href: string; label: string };
  /** small line above the name */ kicker?: string;
  /** the circle at the bottom left; without it the animal stands alone */ value?: React.ReactNode;
  /** small lines under the name */ children?: React.ReactNode;
}) {
  const Title = back ? "h1" : "h2";
  return (
    <div className={FIELD_BOX} style={{ background: FIELD[animal] }}>
      {back && <div className="-ml-1 -mt-2 mb-4"><Back href={back.href}>{back.label}</Back></div>}
      {kicker && <p className={`relative z-10 mb-1 text-[14px] font-medium ${onField(animal)}`}>{kicker}</p>}
      <Title lang="de" className={`relative z-10 hyphens-auto font-extrabold tracking-[-0.02em] [overflow-wrap:anywhere] ${size(typeof title === "string" ? title : "")} ${onField(animal)}`}>
        {title}
      </Title>
      {children && <div className="relative z-10 mt-2 flex flex-col items-start gap-1.5">{children}</div>}
      <div className={`relative flex items-end lg:mt-auto ${value ? "mt-3 min-h-[150px]" : "mt-1 min-h-[120px] justify-end"}`}>
        {value && <div className="relative z-10">{value}</div>}
        <BigAnimal animal={animal} className={`pointer-events-none absolute -bottom-7 -right-10 h-auto ${value ? "w-[min(64%,270px)]" : "w-[min(52%,210px)]"}`} />
      </div>
    </div>
  );
}

/** Nothing known about this pack: no animal, no colour, a «?» where the value would stand. */
export function UnknownField({ title, children, fish }: { title: string; children?: React.ReactNode; /** fish has no value: no circle for one either */ fish?: boolean }) {
  return (
    <div className={`${FIELD_BOX} bg-soft`}>
      <h2 lang="de" className={`hyphens-auto font-extrabold tracking-[-0.02em] text-ink [overflow-wrap:anywhere] ${size(title)}`}>
        {title}
      </h2>
      {children && <div className="mt-2 flex flex-col items-start gap-1.5">{children}</div>}
      {fish ? <div className="h-4" /> : <span aria-hidden className="mt-6 flex h-[112px] w-[112px] shrink-0 items-center justify-center self-center rounded-full border-4 border-dashed border-ink bg-white text-[66px] font-extrabold text-ink">
        ?
      </span>}
    </div>
  );
}
