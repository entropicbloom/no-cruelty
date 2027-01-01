import { notFound } from "next/navigation";
import { PageField } from "../../components/Field";
import { STORES, getStore, searchIndex } from "../../lib/shop";
import { SITE_NAME, pageMetadata } from "../../lib/seo";
import CategoryPicker from "./CategoryPicker";

export const dynamicParams = false;
export function generateStaticParams() {
  return STORES.map((s) => ({ store: s.id }));
}
export function generateMetadata({ params }: { params: { store: string } }) {
  const name = getStore(params.store)?.name ?? "";
  return pageMetadata({
    title: `${name} · ${SITE_NAME}`,
    description: `Labels und Marken bei ${name} nach Tierwohl sortiert: Fleisch, Milch und Eier, Fisch, Fertigprodukte und Süsses. Mit Bewertungen des Schweizer Tierschutz STS und der Quelle zu jedem Eintrag.`,
    path: `/${params.store}`,
    markdown: `/${params.store}.md`,
  });
}

export default function StorePage({ params }: { params: { store: string } }) {
  const store = getStore(params.store);
  if (!store) notFound();
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-16 sm:pt-2">
      <PageField animal="cow" title={store.name} back={{ href: "/rangliste", label: "Laden wechseln" }} />
      <CategoryPicker store={store.id} index={searchIndex(store.id)} />
    </main>
  );
}
