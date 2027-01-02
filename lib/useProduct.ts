"use client";
import { useEffect, useState } from "react";
import type { ProductData } from "./product";

const parts = new Map<string, Promise<Record<string, ProductData>>>();
function load(part: string) {
  let p = parts.get(part);
  if (!p) {
    p = fetch(`/produktdaten/${part}.json`).then((r) => {
      if (r.status === 404) return {};
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => parts.delete(part));
    parts.set(part, p);
  }
  return p;
}

/** undefined: still loading, null: no such product, "failed": no network. Asked for with an id only. */
export function useProduct(id?: string | null): ProductData | null | undefined | "failed" {
  const [got, setGot] = useState<{ id: string; data: ProductData | null | "failed" } | null>(null);
  useEffect(() => {
    if (!id) return;
    let over = false;
    const set = (data: ProductData | null | "failed") => void (over || setGot({ id, data }));
    if (!/[0-9a-f]{2}$/.test(id)) return set(null);
    load(id.slice(-2)).then((all) => set(all[id] ?? null), () => set("failed"));
    return () => void (over = true);
  }, [id]);
  return got && got.id === id ? got.data : undefined;
}
