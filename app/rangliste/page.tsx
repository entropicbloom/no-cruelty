import Link from "next/link";
import { CategoryGlyph } from "../../components/Animals";
import BackLink from "../../components/BackLink";
import { ScoreBox } from "../../components/ScoreBox";
import { OVERALL, named, others, overallView, slugOf } from "../../lib/overall";
import { SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: `Ranglisten über alle Läden · ${SITE_NAME}`,
  description:
    "Welches Poulet, welche Eier, welche Milch hat bei Migros, Coop, Aldi, Lidl und Denner den höchsten Tierwohl-Wert? Pro Produktgruppe eine Rangliste über alle fünf Läden, mit Quellen.",
  path: "/rangliste",
  markdown: "/rangliste.md",
});

export default function OverallIndex() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 pt-4">
      <BackLink href="/">Start</BackLink>
      <h1 className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.02em]">Alle Läden im Vergleich</h1>
      <p className="mt-3 text-[15px] leading-snug text-muted">Das Beste pro Produktgruppe bei Migros, Coop, Aldi, Lidl und Denner.</p>
      <ul className="mt-4 divide-y divide-line">
        {OVERALL.map((c) => {
          const { best } = overallView(c.id)!;
          return (
            <li key={c.id}>
              <Link href={`/rangliste/${slugOf(c)}`} className="flex items-center gap-3 py-3">
                <CategoryGlyph animal={c.animal} product={c.product} size={42} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-medium leading-snug">{c.name}</span>
                  <span className="block text-[13.5px] leading-snug text-muted">
                    {named(best[0])}
                    {best.length > 1 && ` und ${others(best.length - 1)}`}
                  </span>
                </span>
                <ScoreBox grade={best[0].grade} points={best[0].points} aliScore={best[0].aliScore} floor={best[0].kind === "floor"} />
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
