import { notFound } from "next/navigation";
import BackLink from "../../components/BackLink";
import { STORES, getStore } from "../../lib/shop";
import CategoryPicker from "./CategoryPicker";

export const dynamicParams = false;
export function generateStaticParams() {
  return STORES.map((s) => ({ store: s.id }));
}
export function generateMetadata({ params }: { params: { store: string } }) {
  return { title: `${getStore(params.store)?.name ?? ""} · Tierwohl im Laden` };
}

export default function StorePage({ params }: { params: { store: string } }) {
  const store = getStore(params.store);
  if (!store) notFound();
  return (
    <main className="mx-auto w-full max-w-md px-6 pb-16 pt-4">
      <BackLink href="/">Laden wechseln</BackLink>
      <h1 className="mt-3 text-[34px] font-semibold leading-none tracking-[-0.02em]">{store.name}</h1>
      <CategoryPicker store={store.id} />
    </main>
  );
}
