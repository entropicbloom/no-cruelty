import BackLink from "../../components/BackLink";
import Scanner from "../Scanner";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-12 pt-4">
      <BackLink href="/">Start</BackLink>
      <header className="mb-8 mt-3">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-ink">
          Wie wurde dieses Tier behandelt?
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Foto vom Produkt oder Label-Auswahl. Bewertung kommt direkt aus den
          Datenbanken von unabhängigen Tierschutz-Quellen.
        </p>
      </header>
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
