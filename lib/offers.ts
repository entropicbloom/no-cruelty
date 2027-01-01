// For the pages built on the server: standing and offer of every catalog entry. The client has the same from the scan index.
import productsJson from "../data/scan-products.json";
import { betterElsewhere, betterOption } from "./better";
import { offerOf, short, standing, type Offer, type Rated, type Standing } from "./compare";
import type { ScanProduct } from "./products";
import { fishWithBoth } from "./fish";
import { catalog, getStore, type ShopItem } from "./shop";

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
    const p = byId.get(it.id), b = p && (betterOption(products, p) ?? betterElsewhere(products, p));
    c = {
      at: standing(rated as Rated[], short(it)),
      offer: b ? { ...offerOf(b, it.label), shop: b.product.s === it.store ? undefined : getStore(b.product.s)!.name } : null,
    };
    seen.set(it.id, c);
  }
  return c;
}
/** Fish: others for which both rules exist, by hand (research/fish-alternatives.json), else by kind (lib/fish.ts) */
export function fishOffers(it: ShopItem): { offers: Offer[]; other: boolean } | undefined {
  const hand = it.fish?.others;
  if (hand) return { offers: hand.items.map((o) => offerFor(o.id, o.name, it.store)), other: false };
  const p = byId.get(it.id), b = p && fishWithBoth(products, p);
  return b ? { offers: [offerFor(b.product.id, b.product.l, it.store)], other: b.other } : undefined;
}

export function offerFor(id: string, name: string, store: string): Offer {
  const p = byId.get(id)!;
  return { ...offerOf({ product: p, name }), p: null, of: undefined, img: p.i, shop: p.s === store ? undefined : getStore(p.s)!.name };
}
