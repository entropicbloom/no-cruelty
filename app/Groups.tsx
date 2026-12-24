"use client";

import Link from "next/link";
import { CategoryGlyph } from "../components/Animals";
import { ScoreBox } from "../components/ScoreBox";
import { getStore, type AnimalKey, type Grade, type ProductKey, type StoreId } from "../lib/base";
import { useShop } from "../lib/useShop";

export interface Top {
  label: string;
  /** more with the same value */ more: number;
  g?: Grade | null;
  p?: number | null;
  a?: number | null;
  floor: boolean;
}
export interface GroupTile {
  id: string;
  slug: string;
  name: string;
  animal: AnimalKey;
  product?: ProductKey;
  /** the best over all shops, null: too few rated ones for a ranking */ all: Top | null;
  /** the best of each shop that has the group; else what there is instead */ shops: Partial<Record<StoreId, Top | "Nur Schätzungen" | "Ohne Bewertung">>;
}

/** Wide screens: every product group at once, for the chosen shop or over all of them. */
export default function Groups({ groups }: { groups: GroupTile[] }) {
  const shop = useShop();
  const shown = groups.filter((g) => (shop ? shop in g.shops : g.all));
  return (
    <>
      <h2 id="gruppen" className="mb-3 text-[17px] font-medium">
        Das Beste pro Gruppe{shop && ` bei ${getStore(shop)?.name}`}
      </h2>
      <ul className="grid grid-cols-3 gap-x-8">
        {shown.map((g) => {
          const best = shop ? g.shops[shop] : g.all;
            const top = typeof best === "object" ? best : null;
          return (
            <li key={g.id} className="border-t border-line">
              <Link href={shop ? `/${shop}/${g.id}` : `/rangliste/${g.slug}`} className="flex h-full items-center gap-3 py-3 hover:bg-white/60">
                <CategoryGlyph animal={g.animal} product={g.product} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-medium leading-snug">{g.name}</span>
                  <span className="block text-[13.5px] leading-snug text-muted">
                    {top ? `${top.label}${top.more ? ` und ${top.more === 1 ? "ein weiteres" : `${top.more} weitere`}` : ""}` : (best as string)}
                  </span>
                </span>
                {top && <ScoreBox grade={top.g} points={top.p} aliScore={top.a} floor={top.floor} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
