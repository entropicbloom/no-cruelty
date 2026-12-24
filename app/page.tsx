import Link from "next/link";
import { AnimalGlyph } from "../components/Animals";
import { JsonLd } from "../components/JsonLd";
import { SITE, SITE_NAME, pageMetadata } from "../lib/seo";
import Scanner from "./Scanner";
import StartSearch from "./StartSearch";

const DESCRIPTION =
  "Welches Label im Regal ist für die Tiere am besten? Labels und Marken bei Migros, Coop, Aldi, Lidl und Denner nach Tierwohl sortiert, mit Bewertungen des Schweizer Tierschutz STS.";

export const metadata = pageMetadata({ title: SITE_NAME, description: DESCRIPTION, path: "/", markdown: "/llms.txt" });

export default function Start() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-5">
      <header className="mb-3 flex items-end justify-between px-1">
        <h1 className="text-[clamp(19px,5.7vw,22px)] font-semibold leading-none tracking-[-0.01em]">{SITE_NAME}</h1>
        <span className="flex items-end gap-0.5" aria-hidden>
          <AnimalGlyph animal="cow" size={34} />
          <AnimalGlyph animal="pig" size={30} />
          <AnimalGlyph animal="hen" size={25} />
        </span>
      </header>

      <Scanner />

      <div className="mt-4">
        <StartSearch />
      </div>

      <Link
        href="/rangliste"
        className="mt-6 flex h-12 items-center justify-center rounded-2xl border border-ink/20 text-[16px] font-medium active:translate-y-px"
      >
        Alle Ranglisten
      </Link>

      <p className="mt-auto px-1 pt-8 text-[13px] leading-relaxed text-muted">
        Welches Label ist für die Tiere am besten? Verglichen sind Fleisch, Wurst, Eier, Milch, Käse und Fisch bei Migros, Coop, Aldi, Lidl und
        Denner. Unabhängiges Projekt ohne Verbindung zu den Detailhändlern. Bewertungen vom Schweizer Tierschutz STS und weiteren
        genannten Quellen.{" "}
        <Link href="/quellen" className="text-ink underline decoration-line underline-offset-2">
          Quellen und Methode
        </Link>
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE}/#website`,
          // the name Google shows above a result; without it the one of flaessig.com
          name: SITE_NAME,
          alternateName: "tierwohl.flaessig.com",
          url: `${SITE}/`,
          inLanguage: "de-CH",
          description: DESCRIPTION,
        }}
      />
    </main>
  );
}
