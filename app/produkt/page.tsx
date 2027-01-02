import { Suspense } from "react";
import { SITE_NAME, pageMetadata } from "../../lib/seo";
import Product from "./Product";

/** One fixed page for all products, /produkt?id=…: 4,700 pages of their own would be too many files for Cloudflare Pages. Search engines get the lists. */
export const metadata = pageMetadata({
  title: `Produkt · ${SITE_NAME}`,
  description: "Tierwohl-Wert eines Produkts, eine Alternative im Laden, der Vergleich und die Quellen.",
  path: "/produkt",
  noindex: true,
});

export default function ProductPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md px-5 pb-16 sm:pt-2">
      <Suspense>
        <Product />
      </Suspense>
    </main>
  );
}
