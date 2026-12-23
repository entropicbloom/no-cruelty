import Link from "next/link";
import { AnimalGlyph } from "../components/Animals";
import { JsonLd } from "../components/JsonLd";
import { STORES } from "../lib/shop";
import { SITE, SITE_NAME, pageMetadata } from "../lib/seo";
import { STORE_LOGO } from "../components/StoreLogos";
import Scanner from "./Scanner";
import StartSearch from "./StartSearch";

const DESCRIPTION =
  "Welches Label im Regal ist für die Tiere am besten? Labels und Marken bei Migros, Coop, Aldi, Lidl und Denner nach Tierwohl sortiert, mit Bewertungen des Schweizer Tierschutz STS.";

export const metadata = pageMetadata({ title: SITE_NAME, description: DESCRIPTION, path: "/", markdown: "/llms.txt" });

export default function Start() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-6">
      <header className="mb-4 flex items-end justify-between px-1">
        <h1 className="text-[22px] font-semibold leading-none tracking-[-0.01em]">{SITE_NAME}</h1>
        <span className="flex items-end gap-0.5" aria-hidden>
          <AnimalGlyph animal="cow" size={34} />
          <AnimalGlyph animal="pig" size={30} />
          <AnimalGlyph animal="hen" size={25} />
        </span>
      </header>

      <Scanner />

      <div className="mt-8">
        <StartSearch />
      </div>

      <nav aria-labelledby="laden" className="mt-10">
        <h2 id="laden" className="px-1 text-[17px] font-medium">
          Wo kaufst du ein?
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-2.5">
          {STORES.map((s, i) => (
            <li key={s.id} className={i === STORES.length - 1 && STORES.length % 2 ? "col-span-2" : ""}>
              <Link href={`/${s.id}`} className="flex h-[68px] items-center justify-center rounded-2xl bg-white px-4 active:translate-y-px">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={STORE_LOGO[s.id]} alt={s.name} className="max-h-[38px] max-w-[70%] object-contain" />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/rangliste" className="mt-3 inline-block px-1 py-1 text-[15px] underline decoration-line underline-offset-2">
          Alle Läden im Vergleich
        </Link>
      </nav>

      <p className="mt-auto px-1 pt-10 text-[13px] leading-relaxed text-muted">
        Unabhängiges Projekt ohne Verbindung zu den Detailhändlern. Bewertungen vom Schweizer Tierschutz STS und weiteren
        genannten Quellen.{" "}
        <Link href="/quellen" className="text-ink underline decoration-line underline-offset-2">
          Quellen und Methode
        </Link>
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE,
          inLanguage: "de-CH",
          description: DESCRIPTION,
        }}
      />
    </main>
  );
}
