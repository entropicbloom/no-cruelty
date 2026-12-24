// For the pages built on the server: standing and offer of every catalog entry. The client has the same from the scan index.
import productsJson from "../data/scan-products.json";
import { betterOption } from "./better";
import { offerOf, short, standing, type Offer, type Rated, type Standing } from "./compare";
import type { ScanProduct } from "./products";
import { catalog, type ShopItem } from "./shop";

const products = productsJson as unknown as ScanProduct[];
const byId = new Map(products.map((p) => [p.id, p]));
const rated = catalog.items.map(short);

export interface Comparison {
  at: Standing | null;
  offer: Offer | null;
}
const seen = new Map<string, Comparison>();
export function compared(it: ShopItem): Comparison {
  let c = seen.get(it.id);
  if (!c) {
    const p = byId.get(it.id), b = p && betterOption(products, p);
    c = {
      at: standing(rated as Rated[], short(it)),
      offer: b ? offerOf(b) : null,
    };
    seen.set(it.id, c);
  }
  return c;
}
export const photoOf = (id: string) => byId.get(id)?.i;
