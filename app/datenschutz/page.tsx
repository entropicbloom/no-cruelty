import BackLink from "../../components/BackLink";
import { PHOTO_DAYS, PHOTO_MAX } from "@/lib/misses";
import { SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: `Datenschutz · ${SITE_NAME}`,
  description: "Was beim Scannen mit Fotos und Daten passiert, wer verantwortlich ist und wie du etwas löschen lässt.",
  path: "/datenschutz",
});

/** Every sentence here states what the code and the providers' terms do: change it with them (app/api, lib/misses*.ts). */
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

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-12 pt-4 text-[15.5px] leading-relaxed">
      <BackLink href="/">Start</BackLink>
      <h1 className="mb-4 mt-2 text-[32px] font-semibold leading-none tracking-[-0.02em]">Datenschutz</h1>
      <p>Kein Konto, keine Cookies, keine Werbung. Was trotzdem verarbeitet wird, steht hier.</p>

      <Part title="Wer verantwortlich ist">
        <p>
          Francesco Lässig,{" "}
          <a className={A} href={`mailto:${CONTACT}`}>
            {CONTACT}
          </a>
        </p>
      </Part>

      <Part title="Beim Scannen">
        <p>Den Strichcode liest dein Telefon selbst. Kennen wir ihn, verschickt es kein Bild.</p>
        <p>
          Sonst geht das Foto über unsere Seite an Anthropic, deren KI-Modell Claude die Packung liest. Bleibt unklar, welcher Artikel es ist, gehen
          der gelesene Packungstext, der Laden und die Namen ähnlicher Artikel nochmals dorthin. Wir speichern das Foto dabei nicht.
        </p>
        <p>
          Anthropic{" "}
          <Out href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data">
            löscht Eingaben und Antworten nach eigenen Angaben innert 30 Tagen
          </Out>
          . Länger bleiben sie, wenn das Gesetz es verlangt oder es nötig ist, um Verstösse gegen die Nutzungsregeln zu verfolgen; schlägt deren
          automatische Prüfung an, bis zu zwei Jahre. Zum Trainieren der Modelle{" "}
          <Out href="https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training">
            nutzt Anthropic sie dabei standardmässig nicht
          </Out>
          .
        </p>
      </Part>

      <Part title="Was wir nicht gefunden haben">
        <p>
          Haben wir zu einem Strichcode keinen Eintrag oder findet die Suche zu einem Foto nichts, notieren wir den Strichcode oder Marke und Name
          von der Packung, dazu den gewählten Laden, den ersten und letzten Tag, wie oft es vorkam und bei Strichcodes, ob der Scan trotzdem etwas
          zeigte. Damit ergänzen wir die Datenbank. Die Einträge enthalten keine IP-Adresse, kein Gerät und keine Kennung.
        </p>
      </Part>

      <Part title="Fotos, die du uns schickst">
        <p>
          Findet ein Scan nichts, kannst du uns das Foto mit einem Knopf schicken. Nur dann speichern wir es, um das Produkt zu ergänzen:
          verkleinert, ohne die Angaben zu Ort, Zeit und Gerät aus der Bilddatei, mit dem gelesenen Strichcode, Marke und Name, dem Laden, dem Tag
          und einer Nummer.
        </p>
        <p>
          Es liegt in einer Datenbank bei Cloudflare in der EU und wird nicht veröffentlicht. Wir sehen es an, auch mit KI-Werkzeugen von
          Anthropic. Nach spätestens {PHOTO_DAYS} Tagen löschen wir es, in den Sicherungen der Datenbank bleibt es höchstens 7 weitere Tage. Wir
          behalten höchstens {PHOTO_MAX} Fotos, die ältesten gehen zuerst.
        </p>
        <p>
          Schick kein Foto, auf dem Personen oder Persönliches zu sehen sind. Willst du eines früher löschen lassen, schreib uns die Nummer, die nach
          dem Schicken erscheint. Ohne sie finden wir dein Foto vielleicht nicht, weil nichts auf dich verweist.
        </p>
      </Part>

      <Part title="Cloudflare">
        <p>
          Die Seite läuft bei Cloudflare. Bei jedem Aufruf sieht Cloudflare technische Angaben wie IP-Adresse, Browser und aufgerufene Adresse und
          führt darüber Protokolle nach{" "}
          <Out href="https://www.cloudflare.com/privacypolicy/">eigenen Regeln</Out>. Wir sehen Auswertungen zum Verkehr der Seite. Scheitert eine
          Verbindung, kann dein Browser das an Cloudflare melden.
        </p>
      </Part>

      <Part title="Auf deinem Gerät">
        <p>Den gewählten Laden merkt sich dein Browser (lokaler Speicher «laden»). Das Bild der Kamera bleibt auf dem Telefon, bis du scannst wie oben.</p>
      </Part>

      <Part title="Ins Ausland">
        <p>
          Cloudflare ist eine US-Firma mit Servern in vielen Ländern. Sie ist nach dem{" "}
          <Out href="https://www.cloudflare.com/privacypolicy/">Swiss-U.S. Data Privacy Framework</Out> zertifiziert.
        </p>
        <p>
          Anthropic speichert die Daten in den USA und{" "}
          <Out href="https://privacy.claude.com/en/articles/7996890-where-are-your-servers-located-do-you-host-your-models-on-eu-servers">
            kann sie auch in Europa, Asien und Australien verarbeiten
          </Out>
          . Grundlage sind die Standardvertragsklauseln mit Zusatz für die Schweiz in Anthropics{" "}
          <Out href="https://www.anthropic.com/legal/data-processing-addendum">Vertrag zur Datenbearbeitung</Out>.
        </p>
      </Part>

      <Part title="Deine Rechte">
        <p>
          Du kannst Auskunft, Berichtigung und Löschung verlangen, über den Kontakt oben. Beschweren kannst du dich beim{" "}
          <Out href="https://www.edoeb.admin.ch/">Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB)</Out>. Es gilt das
          Schweizer Datenschutzgesetz.
        </p>
      </Part>
      <p className="mt-8 text-[14px] text-muted">Stand: 29. Dezember 2026</p>
    </main>
  );
}
