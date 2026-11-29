import Link from "next/link";
import { AnimalGlyph } from "../components/Animals";
import { STORES } from "../lib/shop";

export default function Start() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 pb-10 pt-10">
      <div className="flex items-end gap-1" aria-hidden>
        <AnimalGlyph animal="cow" size={58} />
        <AnimalGlyph animal="pig" size={50} />
        <AnimalGlyph animal="hen" size={40} />
        <AnimalGlyph animal="sheep" size={46} />
      </div>
      <div className="mt-1 h-px w-full bg-ink/25" />

      <h1 className="mt-8 text-[34px] font-semibold leading-[1.05] tracking-[-0.02em]">
        Was im Regal ist gut für die Tiere?
      </h1>
      <p className="mt-3 max-w-[30ch] text-[16px] leading-snug text-muted">
        Wähle deinen Laden. Danach siehst du die Labels jeder Produktgruppe nach Tierwohl sortiert.
      </p>

      <nav aria-label="Laden wählen" className="mt-9">
        <ul className="divide-y divide-line border-y border-line">
          {STORES.map((s) => (
            <li key={s.id}>
              <Link
                href={`/${s.id}`}
                className="group flex items-baseline justify-between py-3.5 text-[30px] font-semibold tracking-[-0.02em] active:opacity-60"
              >
                {s.name}
                <svg width="22" height="16" viewBox="0 0 22 16" className="text-ink/35 transition-transform group-hover:translate-x-1" aria-hidden>
                  <path d="M1 8h19M13 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-2 pt-12 text-[14px]">
        <Link href="/scan" className="block underline decoration-line underline-offset-4 hover:decoration-ink">
          Packung fotografieren und Label erkennen lassen
        </Link>
        <Link href="/quellen" className="block underline decoration-line underline-offset-4 hover:decoration-ink">
          Woher die Bewertungen kommen
        </Link>
        <p className="pt-3 text-[12px] leading-relaxed text-muted">
          Unabhängiges Projekt ohne Verbindung zu den Detailhändlern. Bewertungen vom Schweizer Tierschutz STS und weiteren
          genannten Quellen.
        </p>
      </div>
    </main>
  );
}
