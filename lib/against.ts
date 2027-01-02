// What stands next to a product: how it compares, and one alternative. From the index of the scan, in the browser.
import { betterElsewhere, betterOption } from "./better";
import { getStore } from "./base";
import { offerOf, standing, type Offer, type Standing } from "./compare";
import { fishWithBoth } from "./fish";
import type { ScanProduct } from "./products";

export interface Against {
  at: Standing | null;
  offer: Offer | null;
  /** farmed fish has no value: others for which both rules exist */ others?: { offers: Offer[]; other: boolean };
}

export function against(index: ScanProduct[], p: ScanProduct, article: string): Against {
  const elsewhere = (b: ScanProduct) => (b.s === p.s ? undefined : getStore(b.s)!.name);
  const fish = (b: ScanProduct, name: string): Offer => ({ ...offerOf({ product: b, name }), p: null, of: undefined, img: b.i, shop: elsewhere(b) });
  const better = betterOption(index, p, article) ?? betterElsewhere(index, p, article), both = fishWithBoth(index, p, article);
  // by hand, else by kind
  const byHand = p.fo?.flatMap(([id, name]) => {
    const to = index.find((x) => x.id === id);
    return to ? [fish(to, name)] : [];
  });
  return {
    at: standing(index, p, article),
    offer: better && { ...offerOf(better, article), shop: elsewhere(better.product) },
    others: byHand ? { offers: byHand, other: false } : both ? { offers: [fish(both.product, both.product.l)], other: both.other } : undefined,
  };
}
