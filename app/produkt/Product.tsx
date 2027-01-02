"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import ProductView from "../../components/Product";
import { A } from "../../components/Chevron";
import { pageOf } from "../../lib/compare";
import { getStore, getView } from "../../lib/base";
import { useProduct } from "../../lib/useProduct";

export default function Product() {
  const id = useSearchParams().get("id"), got = useProduct(id);
  const data = got && got !== "failed" ? got : null;
  useEffect(() => {
    if (data) document.title = `${data.p.l} bei ${getStore(data.p.s)!.name} · Tierwohl-Check`;
  }, [data]);
  if (!data) {
    if (id && got === undefined) return <p className="sr-only">Lädt</p>;
    return (
      <p className="mt-10 text-[16px] leading-snug">
        {got === "failed" ? "Dafür braucht es eine Verbindung. " : "Dieses Produkt haben wir nicht mehr. "}
        <Link href="/" className={A}>
          Zum Start
        </Link>
      </p>
    );
  }
  const { p, it, src, at, offer, others } = data, view = getView(pageOf(p))!;
  // another product: folded again
  return <ProductView key={p.id} p={p} article={p.l} at={at} offer={offer} others={others} why={{ it, src }} back={{ href: `/${p.s}/${view.id}`, label: `${view.name} bei ${getStore(p.s)!.name}` }} />;
}
