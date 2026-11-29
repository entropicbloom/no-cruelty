import Link from "next/link";
import { AnimalGlyph, BookIcon, CameraIcon } from "../components/Animals";
import { STORES } from "../lib/shop";

const LOGO: Record<string, string> = {
  migros: "/stores/migros.svg",
  coop: "/stores/coop.svg",
  aldi: "/stores/aldi.png",
  lidl: "/stores/lidl.svg",
  denner: "/stores/denner.svg",
};

export default function Start() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-8">
      <div className="flex items-end gap-1 px-1" aria-hidden>
        <AnimalGlyph animal="cow" size={52} />
        <AnimalGlyph animal="pig" size={44} />
        <AnimalGlyph animal="hen" size={36} />
        <AnimalGlyph animal="sheep" size={42} />
      </div>
      <div className="mt-1 h-px w-full bg-ink/25" />

      <h1 className="mt-6 px-1 text-[30px] font-semibold leading-[1.05] tracking-[-0.02em]">Wo kaufst du ein?</h1>

      <nav aria-label="Laden wählen" className="mt-5">
        <ul className="grid grid-cols-2 gap-3">
          {STORES.map((s, i) => (
            <li key={s.id} className={i === STORES.length - 1 && STORES.length % 2 ? "col-span-2" : ""}>
              <Link
                href={`/${s.id}`}
                className="flex h-[88px] items-center justify-center rounded-2xl border border-line bg-white px-4 shadow-[0_1px_0_#cdd4c6] active:translate-y-px active:shadow-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={LOGO[s.id]} alt={s.name} className="max-h-[52px] max-w-[75%] object-contain" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link
          href="/scan"
          className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-sheet p-4 text-[15px] font-medium leading-tight active:translate-y-px"
        >
          <CameraIcon size={32} />
          Packung scannen
        </Link>
        <Link
          href="/quellen"
          className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-sheet p-4 text-[15px] font-medium leading-tight active:translate-y-px"
        >
          <BookIcon size={32} />
          Quellen und Methode
        </Link>
      </div>

      <p className="mt-auto px-1 pt-10 text-[12px] leading-relaxed text-muted">
        Unabhängiges Projekt ohne Verbindung zu den Detailhändlern. Bewertungen vom Schweizer Tierschutz STS und weiteren
        genannten Quellen.
      </p>
    </main>
  );
}
