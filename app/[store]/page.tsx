import { notFound } from "next/navigation";
import BackLink from "../../components/BackLink";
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
    <main className="mx-auto w-full max-w-md px-6 pb-16 pt-4">
      <BackLink href="/rangliste">Laden wechseln</BackLink>
      <h1 className="mt-3 text-[34px] font-semibold leading-none tracking-[-0.02em]">{store.name}</h1>
      <CategoryPicker store={store.id} index={searchIndex(store.id)} />
    </main>
  );
}
