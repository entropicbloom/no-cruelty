import Link from "next/link";
import { PageField } from "../../components/Field";
import Scanner from "../Scanner";
import { SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: `Packung scannen · ${SITE_NAME}`,
  description: "Packung oder Strichcode fotografieren und sehen, wie das Produkt beim Tierwohl abschneidet.",
  path: "/scan",
});

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-12 sm:pt-2">
      <div className="home-field">
        <PageField animal="cow" title="Packung scannen" back={{ href: "/", label: "Start" }} roomy />
      </div>
      <Scanner />
      <footer className="mt-auto pt-10 text-[14px] text-muted">
        <Link href="/quellen" className="underline decoration-line underline-offset-2">
          Quellen und Methode
        </Link>
        <Link href="/datenschutz" className="ml-5 underline decoration-line underline-offset-2">
          Datenschutz
        </Link>
      </footer>
    </main>
  );
}
