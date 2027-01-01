import Link from "next/link";
import { AnimalGlyph } from "../../components/Animals";
import { PageField } from "../../components/Field";
import { JsonLd } from "../../components/JsonLd";
import { catalog, laterStands, listDe, listingText } from "../../lib/shop";
import { SITE, SITE_NAME, pageMetadata } from "../../lib/seo";
import fishGear from "../../research/fish-gear.json";
import { FIELD } from "../../lib/base";

const dateDe = (d: string) => new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });

const DESCRIPTION =
  "Woher die Bewertungen stammen und wie Produkte zu einer Bewertung kommen: STS-Label-Kompass, Essen mit Herz, Coop-Tierwohlmatrix 2023, Vorschriften für Zuchtfisch, Eigenmarken, Fertigprodukte und Mindestwerte.";

export const metadata = pageMetadata({
  title: `Quellen und Methode · ${SITE_NAME}`,
  description: DESCRIPTION,
  path: "/quellen",
  markdown: "/quellen.md",
});

const A = "underline decoration-line underline-offset-2 hover:decoration-ink";

interface Gear {
  name: string;
  text: string;
  sources: { url: string; title: string; checked: string; quote: string }[];
}
const GEARS = Object.values(fishGear.gears as Record<string, Partial<Gear>>).filter((g): g is Gear => !!g.text && !!g.sources);

export const viewport = { themeColor: FIELD.calf };

export default function Quellen() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 sm:pt-2 text-[16px] leading-relaxed">
      <PageField animal="calf" title="Quellen und Methode" back={{ href: "/", label: "Start" }} />

      <section className="mt-8 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Was bewertet wird</h2>
        <p>
          Die Rangliste vergleicht die Vorgaben der Labels: Auslauf, Platz, Transport, Schlachtung und vieles mehr. Sie sagt
          nichts über einzelne Betriebe oder ein bestimmtes Produkt aus.
        </p>
        <p>
          Hauptquelle ist der{" "}
          <a className={A} href="https://sts-label-kompass.ch/label-produkt-suchen/" target="_blank" rel="noreferrer">
            STS-Label-Kompass
          </a>{" "}
          des Schweizer Tierschutz STS, der Nachfolger von «Essen mit Herz». Er bewertet Rind, Kalb, Schwein, Poulet, Eier
          und Milch in vier Stufen und zählt die Punkte, die einem Label bis zur Bestwertung fehlen. Weniger Punkte sind
          besser.
        </p>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Wie Produkte zu einer Bewertung kommen</h2>
        <p>Jeder Eintrag sagt beim Aufklappen, auf welchem Weg er bewertet wurde:</p>
        <dl className="space-y-3">
          <div>
            <dt className="font-medium">Direkt</dt>
            <dd className="text-muted">
              Das Label auf der Packung ist selbst bewertet, zum Beispiel Knospe oder IP-Suisse. Trägt Schweizer
              Fleisch kein Label, gilt die Bewertung der Schweizer Gesetzgebung, bei Import die des Herkunftsrechts.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Bewertet als</dt>
            <dd className="text-muted">
              Die meisten Eigenmarken, etwa Naturaplan, Migros Bio oder M-Budget, bewertet der Label-Kompass nicht einzeln.
              Ausnahmen sind Coop Naturafarm und Lidl Cura Porc. Trägt eine Eigenmarke ein zertifiziertes Label, zum Beispiel
              die Knospe, zeigen wir dessen Bewertung und nennen den Beleg. Diese Zuordnung stammt von uns, nicht vom STS.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Abgeleitet</dt>
            <dd className="text-muted">
              Für Käse, Butter, Rahm und Joghurt übernehmen wir die Milch-Bewertung desselben Labels, nur bei Kuhmilch. Für
              Wurst die Fleisch-Bewertung der enthaltenen Tierart, bei Mischungen die schlechteste. Für Teigwaren und Mayonnaise die
              Bewertung der Eier, wenn der Hersteller sie angibt. Für Fertigprodukte, Asia-Gerichte, Babynahrung, Glace, Milchgetränke, Süsses und Gebäck die Bewertung der
              Hauptzutat (Fleisch, sonst Milch oder Ei), bei mehreren die schlechteste, wenn ihre Herkunft angegeben ist. Enthält ein Produkt Fleisch,
              zählt nur das Fleisch. Käse und Ei nennt der Hinweis. Bei Truthahn und Lamm die Bewertung des Standards, den das
              Fleisch erfüllt, zum Beispiel das Schweizer Gesetz.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ältere STS-Punkte</dt>
            <dd className="text-muted">
              Manche Standards bewertet der aktuelle Label-Kompass nicht, etwa EU-Bio, BTS-Poulet oder Truthahn. Dafür zeigen
              wir die STS-Punkte, die Coop 2023 in seiner Tierwohlmatrix veröffentlicht hat. Sie sehen in der
              Liste gleich aus wie die heutigen, ohne Stufe, und unter «Warum dieser Wert?» steht «STS 2023». Der STS hat seine Punkte seither teils neu berechnet, der Vergleich mit
              aktuellen Werten ist deshalb nur ungefähr. Einige Labels wie Retour aux Sources, Optigal oder Coop Freiland
              hatte der STS bis Mai 2026 auf seiner Seite Essen mit Herz bewertet, der Label-Kompass führt sie nicht mehr. Dort
              zeigen wir diese letzte Bewertung, mit dem Vermerk «STS 2026 (frühere Bewertung)».
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-medium">
              Mindestwert
              <span className="rounded-md bg-ink/60 px-1.5 text-[13px] leading-snug text-white" aria-hidden>
                ≥
              </span>
            </dt>
            <dd className="text-muted">
              Ist ein Label gar nicht bewertet, steht das Produkt beim Wert, den die Herkunft mindestens garantiert: das
              Schweizer oder das EU-Gesetz. Für Bio ohne Knospe ist das RAUS, weil die Schweizer Bio-Verordnung regelmässigen
              Auslauf verlangt. Ausnahme sind die Bio-Eigenmarken der Migros: Ihre Schweizer Rohstoffe müssen von Betrieben mit
              Bio-Suisse-Zertifikat stammen, Produkte daraus erhalten darum den Wert der Knospe. Garantiert ein Händler selbst einen Mindeststandard, etwa Lidl für frisches Geflügel, steht
              das Produkt bei diesem Wert, mit dem Hinweis, dass es eine Angabe des Händlers ist. Das «≥» heisst: kann besser sein.
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-medium">
              Von uns zugeordnet
              <span className="rounded-md border-2 border-dashed border-ink/40 px-1.5 text-[13px] leading-snug" aria-hidden>
                ≈
              </span>
            </dt>
            <dd className="text-muted">
              Bei vielen Fertigprodukten, Käsen und Süsswaren steht nicht auf der Packung, woher Fleisch, Milch oder Eier stammen.
              Dann rechnen wir mit dem, was im Herstellungsland mindestens gilt: in der EU das EU-Gesetz, ebenso in Grossbritannien, dessen Regeln aus der EU stammen, sonst der
              STS-Wert für Länder ohne geprüfte Standards. In der Schweiz hergestellte Milchprodukte erhalten den Wert des Schweizer
              Gesetzes, ausser etwas deutet auf importierte Milch hin. Das Schweizer Gesetz gilt auch für Schweizer Fleisch, dessen Tierart
              nicht angegeben ist, mit dem schlechteren Wert von Schwein und Rind. Bei anderen Schweizer Produkten kann der Rohstoff importiert sein, deshalb gilt dort vorsichtig das EU-Gesetz,
              ebenso wenn das Herstellungsland fehlt. Eier mit angegebener Haltung, aber ohne Land, erhalten den Wert der EU-Vorgabe für
              Freiland- oder Bodenhaltung. Hat ein Schweizer Produkt kein bewertetes Label, steht aber die Haltung auf der Packung, nehmen
              wir den STS-Wert für den nächsten bewerteten Standard, der nicht mehr verlangt als angegeben. Bisher sind das nur Schweizer
              Freilandeier, sie erhalten den Wert für BTS und RAUS. Bio-Produkte erhalten den Wert von EU-Bio, Trutenfleisch aus der EU den von
              Poulet. Das ist unsere Annahme, keine Bewertung des STS. Solche Werte stehen in einer eigenen Liste, ohne Stufe,
              und sind nie die beste Wahl.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Vergleich und Vorschlag</dt>
            <dd className="text-muted">
              Verglichen wird im gleichen Laden und in der engen Art, Salami mit Salami. Es zählen nur Werte des STS, keine Zuordnungen von
              uns. Hat eine Art weniger als drei, nehmen wir die ganze Gruppe und sagen es. Vorgeschlagen wird höchstens ein Produkt der
              gleichen Art, das zurzeit im Sortiment steht und mindestens 10 Punkte mehr hat. Hat der Laden keines und liegt der Wert unter 50,
              nennen wir eines aus einem anderen Laden mit mindestens 55. Preis und Geschmack kennen wir nicht.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ohne tierische Zutat</dt>
            <dd className="text-muted">
              Manche Produkte einer Gruppe enthalten laut Zutatenliste nichts vom Tier, etwa viele koreanische Ramyun. Sie stehen
              in einer eigenen Liste, damit die Suche sie findet, und haben keinen Tierwohl-Wert. Woraus ein Aroma besteht, geben
              die Hersteller meist nicht an.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Zuchtfisch</dt>
            <dd className="text-muted">
              Zuchtfisch hat keinen Tierwohl-Wert. Zwei Fragen lassen sich belegen: Ist die Betäubung vor dem Töten vorgeschrieben, durch
              Gesetz oder Label? Und schreibt das Label eine feste Höchstdichte vor, also wie viele Tiere höchstens im Wasser sein dürfen?
              Wo wir eine Alternative nennen, ist beides vorgeschrieben. Die Antwort steht bei jedem Eintrag, dessen Fisch ganz aus der Zucht stammt, auch wo wir es nicht wissen. Mischungen mit Wildfang und
              Muscheln haben keine. Es sind Vorschriften, ob ein Betrieb sie einhält,
              wissen wir nicht. Zusammengezählt werden die Antworten nicht: Bio-Crevetten, die auf Eis getötet werden dürfen, stünden sonst
              gleich da wie betäubte Forellen. Das ASC-Logo belegt die Betäubung noch nicht: Der neue Standard verlangt sie bei Fischen, gilt
              aber erst ab Mai 2028 für alle Betriebe. Bei Crevetten verlangt er sie nicht. Gesetzliche Höchstdichten, etwa in der Schweiz und
              in Norwegen, stehen beim Eintrag, soweit wir sie gelesen haben. Das Aquatic Life Institute bewertet Zertifikate von 0 bis 10, die
              Zahl steht nur beim Eintrag. fair-fish beantwortet eine andere Frage, nämlich wie gut eine Tierart in der Zucht überhaupt leben
              kann, und gibt Lachs und Forelle dort 0 bis 1 von 10 Punkten.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Wildfang</dt>
            <dd className="text-muted">
              MSC bewertet Bestände und Fischerei, nicht das Tierwohl. Wildfang hat deshalb keinen Tierwohl-Wert, sondern die Fangmethode, wo
              Packung, Hersteller oder Migipedia sie nennen, und einen Satz dazu, was sie für die Fische bedeutet. fair-fish hat erst einzelne
              Fischarten mit einer bestimmten Fangmethode geprüft, dort steht die Punktzahl von 0 bis 10 beim Eintrag.
              <details className="mt-1">
                <summary className="cursor-pointer underline decoration-line underline-offset-2">Die Sätze zu den Fangmethoden und ihre Quelle</summary>
                <span className="mt-2 block">
                  Sie beschreiben die Methode allgemein, nicht den Fang des einzelnen Produkts, und sind keine Rangliste. fishcount ist eine
                  britische Tierschutz-Organisation.
                </span>
                <ul className="mt-2 space-y-3">
                  {GEARS.map((g) => (
                    <li key={g.name}>
                      <span className="block text-ink">
                        {g.name}: {g.text}
                      </span>
                      {g.sources.map((q) => (
                        <span key={q.url} className="block text-[14px]">
                          <a className={A} href={q.url} target="_blank" rel="noreferrer">
                            {q.title}
                          </a>
                          , gelesen am {dateDe(q.checked)}: <span lang="en">«{q.quote}»</span>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </details>
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ohne Bewertung</dt>
            <dd className="text-muted">
              Für Kaninchen, Wild, Ziege, Pferd, Ente, importiertes Lamm sowie Schaf-, Ziegen- und Büffelmilch gibt es
              keine Tierwohl-Bewertung. Diese Produkte stehen trotzdem in der Liste, damit du siehst, was es gibt. Wo
              Tierschutzorganisationen, Gesetze oder Händler etwas Belegtes dazu sagen, steht es als Hinweis beim Eintrag,
              ohne Punkte.
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Tierwohl-Wert und Linie mit dem Tier</h2>
        <div className="py-1" aria-hidden>
          <AnimalGlyph animal="pig" size={34} />
        </div>
        <p>
          Die App rechnet die STS-Punkte in einen Tierwohl-Wert von 0 bis 100 um, damit mehr besser ist: 100 minus den Anteil der
          fehlenden Punkte an 54, dem schlechtesten Wert im Label-Kompass. Aus 13 fehlenden Punkten wird 76, aus 54 wird 0. Die
          Reihenfolge ändert sich dadurch nicht. Auf der Linie steht links 0, rechts 100, das Tier steht beim Wert des
          Labels. Die Farbbänder zeigen grob, wo die vier Stufen des Label-Kompass liegen. Die genauen Grenzen veröffentlicht
          der STS nicht. Eine Stufe zeigen wir deshalb nur, wenn der Label-Kompass sie selbst vergibt.
        </p>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Alle Quellen</h2>
        <ul className="space-y-3">
          {catalog.sources.map((s) => (
            <li key={s.id}>
              <a className={`font-medium ${A}`} href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
              <span className="block text-[14px] text-muted">
                {s.publisher}
                {s.year ? `, ${s.year}` : ""}. {s.scale}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Sortiment</h2>
        <p>
          Welche Labels ein Laden führt, haben wir am{" "}
          {dateDe(catalog.generated)} aus Online-Shops, Produktseiten und Berichten der Händler erhoben
          {laterStands().map(([d, names]) => `, für ${listDe(names)} am ${dateDe(d)}`).join("")}. Jeder Eintrag verlinkt seine Belege. Das Angebot
          wechselt und unterscheidet sich zwischen Filialen. Unsichere Einträge sind beim Aufklappen markiert.
        </p>
        <p>{listingText()}</p>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Fotos</h2>
        <p>
          Die Packungsfotos und die Namen zu Strichcodes, die nicht in den Ranglisten vorkommen, stammen von{" "}
          <a className={A} href="https://ch.openfoodfacts.org/" target="_blank" rel="noreferrer">
            Open Food Facts
          </a>
          , einer offenen Datenbank. Die Daten stehen unter der{" "}
          <a className={A} href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">
            Open Database License
          </a>
          , die Fotos unter der Lizenz{" "}
          <a className={A} href="https://creativecommons.org/licenses/by-sa/3.0/deed.de" target="_blank" rel="noreferrer">
            CC BY-SA 3.0
          </a>
          . Wir haben die Fotos verkleinert und wo nötig gedreht oder zugeschnitten, die kleinen Fassungen stehen unter derselben Lizenz. Bei jedem
          Foto ist das Produkt verlinkt. Es zeigt ein Beispiel aus dem Eintrag, die Packung kann inzwischen anders aussehen.
        </p>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Als Text für Programme</h2>
        <p>
          Alle Ranglisten gibt es auch als Text mit allen Details und Belegen, damit KI-Assistenten und andere Programme
          Fragen dazu beantworten können, etwa warum ein Label vor einem anderen steht. Einstieg ist{" "}
          <a className={A} href="/llms.txt">
            llms.txt
          </a>
          . Dort sind auch der vollständige Katalog als JSON und die Rohrecherche verlinkt.
        </p>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Logos</h2>
        <p className="text-[14px] text-muted">
          Die Logos gehören den jeweiligen Labelorganisationen und Detailhändlern. Wir zeigen sie nur, damit du das Label im
          Laden wiedererkennst. Ein Logo heisst nicht, dass jedes Produkt der Marke das Label trägt, massgeblich ist die
          Packung. Label-Logos wie im{" "}
          <a className={A} href="https://sts-label-kompass.ch/label-produkt-suchen/" target="_blank" rel="noreferrer">
            STS-Label-Kompass
          </a>
          ; Logos von MSC, GLOBALG.A.P., EU-Bio und der Läden von{" "}
          <a className={A} href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">
            Wikimedia Commons
          </a>{" "}
          (gemeinfrei).
        </p>
      </section>

      <p className="mt-10 text-[13px] text-muted">
        Unabhängiges Projekt ohne Verbindung zu Migros, Coop, Aldi, Lidl, Denner, dem STS oder einem Label. Labels, die wir in diesen Läden
        nicht gefunden haben, nennen wir allein nach ihrer Bewertung, ohne Bezahlung.
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: `${SITE_NAME}: Labels und Marken im Schweizer Detailhandel nach Tierwohl`,
          description:
            "Labels und Marken von Fleisch, Milchprodukten, Eiern, Fisch und Fertigprodukten bei Migros, Coop, Aldi, Lidl und Denner, mit der Tierwohl-Bewertung des Schweizer Tierschutz STS (Label-Kompass), wie sie zugeordnet wurde, und der Quelle zu jedem Eintrag.",
          url: `${SITE}/quellen`,
          inLanguage: "de-CH",
          spatialCoverage: "Schweiz",
          dateModified: [catalog.generated, ...Object.values(catalog.categoryStand ?? {})].sort().at(-1),
          isAccessibleForFree: true,
          isBasedOn: catalog.sources.map((s) => ({ "@type": "CreativeWork", name: s.name, publisher: s.publisher, url: s.url })),
          distribution: [
            { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/daten/katalog.json` },
            { "@type": "DataDownload", encodingFormat: "text/markdown", contentUrl: `${SITE}/llms.txt` },
          ],
        }}
      />
      <p className="mt-9">
        <Link href="/datenschutz" className={A}>
          Datenschutz
        </Link>
      </p>
    </main>
  );
}
