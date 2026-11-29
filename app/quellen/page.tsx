import { AnimalGlyph } from "../../components/Animals";
import BackLink from "../../components/BackLink";
import { catalog } from "../../lib/shop";

export const metadata = { title: "Quellen und Methode · Tierwohl im Laden" };

const A = "underline decoration-line underline-offset-2 hover:decoration-ink";

export default function Quellen() {
  return (
    <main className="mx-auto w-full max-w-md px-6 pb-16 pt-4 text-[16px] leading-relaxed">
      <BackLink href="/">Start</BackLink>
      <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.02em]">Quellen und Methode</h1>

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
              Das Label auf der Packung ist selbst bewertet, zum Beispiel KAGfreiland oder IP-Suisse. Trägt Schweizer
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
              Wurst die Fleisch-Bewertung der enthaltenen Tierart, bei Mischungen die schlechteste. Für Eierteigwaren die
              Bewertung der Eier, wenn der Hersteller sie angibt.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ältere STS-Punkte</dt>
            <dd className="text-muted">
              Manche Standards bewertet der aktuelle Label-Kompass nicht, etwa EU-Bio, BTS-Poulet oder Truthahn. Dafür zeigen
              wir die STS-Punkte, die Coop 2023 in seiner Tierwohlmatrix veröffentlicht hat. Sie stehen ohne Stufe in der
              Liste und sind mit «STS 2023» markiert. Der STS hat seine Punkte seither teils neu berechnet, der Vergleich mit
              aktuellen Werten ist deshalb nur ungefähr.
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-medium">
              Mindestwert
              <span className="inline-block w-10 border-t-2 border-dashed border-ink/30" aria-hidden />
            </dt>
            <dd className="text-muted">
              Ist ein Label gar nicht bewertet, steht das Produkt beim Wert, den die Herkunft mindestens garantiert: das
              Schweizer oder das EU-Gesetz. Für Bio ohne Knospe ist das RAUS, weil die Schweizer Bio-Verordnung regelmässigen
              Auslauf verlangt. Die gestrichelte Linie heisst: kann besser sein. Essen mit Herz hatte einige Bio-Linien bis
              Mai 2026 deutlich besser bewertet, das steht beim Eintrag.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Zuchtfisch</dt>
            <dd className="text-muted">
              Zertifikate wie ASC oder GLOBALG.A.P. bewertet das Aquatic Life Institute auf einer eigenen Skala von 0 bis 10.
              Diese Einträge stehen in einer eigenen Liste.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Ohne Bewertung</dt>
            <dd className="text-muted">
              Für Wildfang, Kaninchen, Wild, Ziege, Pferd und Ente gibt es keine Tierwohl-Bewertung der Labels, ebenso wenn
              die Herkunft unklar ist. Diese Produkte stehen trotzdem in der Liste, damit du siehst, was es gibt.
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-9 space-y-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Die Linie mit dem Tier</h2>
        <div className="py-1" aria-hidden>
          <AnimalGlyph animal="pig" size={34} />
        </div>
        <p>
          Links steht die STS-Bestwertung (0 Punkte), rechts das gesetzliche Minimum oder weniger. Das Tier steht dort, wo
          das Label liegt, die Liste ist nach Punkten sortiert. Die Farbbänder zeigen grob, wo die vier Stufen des
          Label-Kompass liegen. Die genauen Grenzen veröffentlicht der STS nicht. Eine Stufe zeigen wir deshalb nur, wenn der
          Label-Kompass sie selbst vergibt.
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
          {new Date(catalog.generated).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" })} aus
          Online-Shops, Produktseiten und Berichten der Händler erhoben. Jeder Eintrag verlinkt seine Belege. Das Angebot
          wechselt und unterscheidet sich zwischen Filialen. Unsichere Einträge sind beim Aufklappen markiert.
        </p>
      </section>

      <p className="mt-10 text-[13px] text-muted">
        Unabhängiges Projekt ohne Verbindung zu Migros, Coop, Aldi, Lidl, Denner oder dem STS.
      </p>
    </main>
  );
}
