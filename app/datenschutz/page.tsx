import { PageField } from "../../components/Field";
import { PHOTO_DAYS } from "@/lib/misses";
import { SITE_NAME, pageMetadata } from "../../lib/seo";
import { FIELD } from "../../lib/base";

export const metadata = pageMetadata({
  title: `Datenschutz · ${SITE_NAME}`,
  description: "Was beim Scannen mit Fotos und Daten passiert, wer verantwortlich ist und wohin Daten gehen.",
  path: "/datenschutz",
});

/** Every sentence here states what the code and the providers' terms do: change it with them (app/api, middleware.ts, lib/misses*.ts). */
const CONTACT = "kontakt@tierwohlcheck.ch";

const A = "underline decoration-line underline-offset-2 hover:decoration-ink";
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className={A} href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);
const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-8 space-y-3">
    <h2 className="text-[20px] font-semibold tracking-[-0.01em]">{title}</h2>
    {children}
  </section>
);

export const viewport = { themeColor: FIELD.rabbit };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-12 sm:pt-2 text-[15.5px] leading-relaxed">
      <div className="mb-4">
        <PageField animal="rabbit" title="Datenschutz" back={{ href: "/", label: "Start" }} />
      </div>
      <p>Kein Konto, keine Cookies, keine Werbung. Was trotzdem verarbeitet wird, steht hier.</p>

      <Part title="Wer verantwortlich ist">
        <p>
          Francesco Lässig,{" "}
          <a className={A} href={`mailto:${CONTACT}`}>
            {CONTACT}
          </a>
        </p>
        <p>
          Schreibst du uns, brauchen wir deine E-Mail, um zu antworten. Cloudflare leitet sie an ein Postfach beim Schweizer Anbieter Proton
          weiter.
        </p>
      </Part>

      <Part title="Beim Scannen">
        <p>Den Strichcode liest dein Telefon selbst. Genügt er, verschickt es kein Bild.</p>
        <p>
          Sonst geht das Foto über unsere Seite an Anthropic, deren KI-Modell Claude die Packung liest. Bleibt unklar, welcher Artikel es ist, gehen
          der gelesene Packungstext, der Laden und die Namen ähnlicher Artikel nochmals dorthin. Wir speichern das Foto dabei nicht.
        </p>
        <p>
          Anthropic{" "}
          <Out href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data">
            löscht Eingaben und Antworten nach eigenen Angaben in der Regel innert 30 Tagen
          </Out>
          , bei gesetzlicher Pflicht oder Verstössen gegen die Nutzungsregeln später. Stuft deren automatische Prüfung etwas als Verstoss ein, bleibt
          es bis zu zwei Jahre, die Einstufung bis zu sieben. Zum Trainieren der Modelle{" "}
          <Out href="https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training">
            nutzt Anthropic sie dabei standardmässig nicht
          </Out>
          .
        </p>
      </Part>

      <Part title="Was wir nicht gefunden haben">
        <p>
          Haben wir zu einem Strichcode keinen Eintrag oder findet die Suche zu einem Foto nichts, notieren wir den Strichcode oder Marke und Name
          von der Packung, dazu den gewählten Laden, den ersten und letzten Tag, wie oft es vorkam und bei Strichcodes, ob wir das Produkt beim letzten Mal am Namen
          erkannt haben. Damit ergänzen wir die Datenbank. Die Einträge enthalten keine IP-Adresse, kein Gerät und keine Kennung. Wir behalten sie ohne
          feste Frist, höchstens 5000 je Liste.
        </p>
        <p>
          Tippst du nach einem Scan auf «Strichcode ergänzen», gehen nur der Strichcode, das angezeigte Produkt und der gewählte Laden an uns, kein
          Foto. Wir speichern sie mit dem ersten und letzten Tag und der Anzahl, ebenso ohne feste Frist und höchstens 5000 Einträge.
        </p>
      </Part>

      <Part title="Fotos, die du uns schickst">
        <p>
          Findet ein Scan nichts, kannst du uns das Foto mit einem Knopf schicken. Nur dann speichern wir es, um das Produkt zu ergänzen:
          verkleinert, ohne die Angaben zu Ort, Zeit und Gerät aus der Bilddatei, mit dem gelesenen Strichcode, Marke und Name, dem Laden, dem Tag
          und einer Nummer.
        </p>
        <p>
          Es liegt in einer Datenbank bei Cloudflare in der EU und wird nicht veröffentlicht. Wir sehen es an, auch mit Claude über denselben Zugang
          wie beim Scannen. Nach {PHOTO_DAYS} Tagen löschen wir es, ausgelöst vom ersten Seitenaufruf danach. In den Sicherungen der Datenbank
          bleibt es bis zu 30 Tage länger.
        </p>
        <p>
          Schick kein Foto, auf dem Personen oder Persönliches zu sehen sind. Willst du eines früher löschen lassen, schreib uns die Nummer, die nach
          dem Schicken erscheint. Ohne sie finden wir dein Foto vielleicht nicht, weil nichts auf dich verweist.
        </p>
      </Part>

      <Part title="Cloudflare">
        <p>
          Die Seite läuft bei Cloudflare. Um sie auszuliefern und zu schützen, verarbeitet Cloudflare bei jedem Aufruf technische Angaben wie
          IP-Adresse, Browser und aufgerufene Adresse und führt darüber Protokolle, als unser Auftragsbearbeiter (
          <Out href="https://www.cloudflare.com/cloudflare-customer-dpa/">Vertrag zur Datenbearbeitung</Out>,{" "}
          <Out href="https://www.cloudflare.com/privacypolicy/">Datenschutzerklärung von Cloudflare</Out>). Wir sehen Auswertungen zum Verkehr der
          Seite.
        </p>
      </Part>

      <Part title="Auf deinem Gerät">
        <p>Den gewählten Laden merkt sich dein Browser (lokaler Speicher «laden»). Solange du nicht scannst, bleibt das Kamerabild auf dem Telefon.</p>
        <p>Öffnest du die App vom Startbildschirm, speichert sie auf dem Telefon eine Kopie ihrer Seite und der Produktdaten (etwa 3 MB), damit das Scannen auch ohne Verbindung geht. Über dich steht darin nichts.</p>
      </Part>

      <Part title="Ins Ausland">
        <p>
          Cloudflare verarbeitet Daten in den USA, im Europäischen Wirtschaftsraum und in weiteren Ländern, in denen Server stehen. Die Firma ist
          nach dem <Out href="https://www.cloudflare.com/privacypolicy/">Swiss-U.S. Data Privacy Framework</Out> zertifiziert. Fällt die
          Zertifizierung weg, gelten laut dem Vertrag oben Standardvertragsklauseln, wie auch für andere Länder ohne angemessenen Datenschutz.
        </p>
        <p>
          Vertragspartner für das Lesen der Fotos ist Anthropic Ireland. Die Daten werden in den USA gespeichert und{" "}
          <Out href="https://privacy.claude.com/en/articles/7996890-where-are-your-servers-located-do-you-host-your-models-on-eu-servers">
            können auch in Europa, Asien, Australien und weiteren Ländern verarbeitet werden
          </Out>
          , in denen Anthropic oder verbundene Firmen tätig sind. Grundlage sind die Standardvertragsklauseln mit Zusatz für die Schweiz in
          Anthropics <Out href="https://www.anthropic.com/legal/data-processing-addendum">Vertrag zur Datenbearbeitung</Out>.
        </p>
      </Part>

      <Part title="Deine Rechte">
        <p>Du kannst Auskunft, Berichtigung und Löschung verlangen, über den Kontakt oben.</p>
      </Part>
      <p className="mt-8 text-[14px] text-muted">Stand: 2. Januar 2027</p>
    </main>
  );
}
