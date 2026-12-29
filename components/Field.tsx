// One strong colour field at the top of a page, with one large animal. The colour is the animal's, never a verdict.
import Link from "next/link";
import { FIELD, type AnimalKey } from "../lib/base";
import { BigAnimal } from "./BigAnimals";

/** Full width on a phone, a rounded panel from `sm` on */
export const BLEED = "-mx-5 sm:mx-0 sm:mt-3 sm:rounded-3xl";

export function Back({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="relative z-10 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[15px] font-medium text-ink">
      <svg width="14" height="12" viewBox="0 0 16 14" aria-hidden className="shrink-0">
        <path d="M15 7H2M7 1 1 7l6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </Link>
  );
}

/** White title on the dark blue of the fish: large and bold, so that it reads */
export const onField = (animal: AnimalKey) => (animal === "fish" ? "text-white" : "text-ink");

/** The head of a list or text page: back, title, the animal in the corner */
export function PageField({ animal, title, back, children, roomy }: { animal: AnimalKey; title: string; back?: { href: string; label: React.ReactNode }; children?: React.ReactNode; /** a button overlaps the lower edge */ roomy?: boolean }) {
  return (
    <header className={`${BLEED} relative overflow-hidden px-5 ${roomy ? "pb-[68px]" : "pb-5"} pt-3`} style={{ background: FIELD[animal] }}>
      {back && <Back href={back.href}>{back.label}</Back>}
      <h1 lang="de" className={`relative z-10 mt-4 hyphens-auto text-[36px] font-extrabold leading-[0.95] tracking-[-0.025em] [overflow-wrap:anywhere] ${onField(animal)}`}>
        {title}
      </h1>
      {children}
      <BigAnimal animal={animal} className="field-art pointer-events-none -mb-7 -mr-6 ml-auto mt-1 block h-auto w-[190px]" />
    </header>
  );
}
