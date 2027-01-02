// What the page of a product needs, for the pages built on the server (app/produktdaten). The scan has the same from its index.
import productsJson from "../data/scan-products.json";
import { against, type Against } from "./against";
import type { Why } from "../components/Reasons";
import type { ScanProduct } from "./products";
import { catalog } from "./shop";

export interface ProductData extends Why, Against {
  p: ScanProduct;
}

const products = productsJson as unknown as ScanProduct[];
const byId = new Map(products.map((p) => [p.id, p]));
const sourceById = new Map(catalog.sources.map((s) => [s.id, s]));
/** Products are kept in 256 files by the end of their id: one is a few kB */
export const partOf = (id: string) => id.slice(-2);
export const PARTS = [...new Set(catalog.items.map((i) => partOf(i.id)))].sort();

export function partData(part: string): Record<string, ProductData> {
  return Object.fromEntries(
    catalog.items.filter((i) => partOf(i.id) === part).map((i) => {
      const { search: _s, packName: _p, evidence, ...it } = i;
      const whole = byId.get(i.id)!, { n: _n, e: _e, m: _m, v: _v, ...p } = whole;
      const src = i.sourceId ? sourceById.get(i.sourceId) : undefined;
      return [i.id, { p, it: { ...it, evidence: evidence.slice(0, 4) }, src: src && { name: src.name, url: src.url }, ...against(products, whole, whole.l) }];
    }),
  );
}
