import Link from "next/link";
import { CategoryGlyph } from "../../components/Animals";
import { PageField } from "../../components/Field";
import { ScoreBox } from "../../components/ScoreBox";
import { STORE_LOGO } from "../../components/StoreLogos";
import { OVERALL, named, others, overallView, slugOf } from "../../lib/overall";
import { SITE_NAME, pageMetadata } from "../../lib/seo";
import { FISH_NOTE, STORES } from "../../lib/shop";
import { FIELD } from "../../lib/base";

export const metadata = pageMetadata({
  title: `Ranglisten über alle Läden · ${SITE_NAME}`,
  description:
    "Welches Poulet, welche Eier, welche Milch hat bei Migros, Coop, Aldi, Lidl und Denner den höchsten Tierwohl-Wert? Pro Produktgruppe eine Rangliste über alle fünf Läden, mit Quellen.",
  path: "/rangliste",
  markdown: "/rangliste.md",
});

export const viewport = { themeColor: FIELD.hen };

export default function OverallIndex() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 sm:pt-2">
      <PageField animal="hen" title="Ranglisten" back={{ href: "/", label: "Start" }} />
      <nav aria-labelledby="laden" className="mt-6">
        <h2 id="laden" className="text-[15px] font-medium text-muted">
          Ein Laden, alle Produkte
        </h2>
        <ul className="mt-2 grid grid-cols-6 gap-2">
          {STORES.map((s, i) => (
            <li key={s.id} className={i < 2 ? "col-span-3" : "col-span-2"}>
              <Link href={`/${s.id}`} className="flex h-[60px] items-center justify-center rounded-2xl bg-soft px-3 active:translate-y-px">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={STORE_LOGO[s.id]} alt={s.name} className="max-h-[34px] max-w-[80%] object-contain" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <h2 className="mt-9 text-[15px] font-medium text-muted">Alle Läden im Vergleich, das Beste pro Gruppe</h2>
      <ul className="mt-1 divide-y divide-line">
        {OVERALL.map((c) => {
          const { best, signs } = overallView(c.id)!;
          return (
            <li key={c.id}>
              <Link href={`/rangliste/${slugOf(c)}`} className="flex items-center gap-3 py-3">
                <CategoryGlyph animal={c.animal} product={c.product} size={42} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-medium leading-snug">{c.name}</span>
                  <span className="block text-[13.5px] leading-snug text-muted">
                    {signs ? FISH_NOTE : named(best[0])}
                    {!signs && best.length > 1 && ` und ${others(best.length - 1)}`}
                  </span>
                </span>
                {!signs && <ScoreBox grade={best[0].grade} points={best[0].points} floor={best[0].kind === "floor"} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
