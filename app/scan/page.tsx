import BackLink from "../../components/BackLink";
import Scanner from "../Scanner";
import { SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: `Packung scannen · ${SITE_NAME}`,
  description: "Packung fotografieren und sehen, wie das Label darauf beim Tierwohl abschneidet. Bewertungen vom STS-Label-Kompass.",
  path: "/scan",
});

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-12 pt-4">
      <BackLink href="/">Start</BackLink>
      <h1 className="mb-5 mt-2 text-[32px] font-semibold leading-none tracking-[-0.02em]">Packung scannen</h1>
      <Scanner />
      <footer className="mt-auto pt-10 text-[11px] text-muted">
        Bewertungen vom{" "}
        <a
          href="https://sts-label-kompass.ch/label-produkt-suchen/"
          target="_blank"
          rel="noreferrer"
          className="text-ink underline decoration-line underline-offset-2"
        >
          STS-Label-Kompass
        </a>{" "}
        des Schweizer Tierschutz STS. Eigenmarken sind wie in der Laden-Ansicht dem Label zugeordnet, das sie tragen.
      </footer>
    </main>
  );
}
