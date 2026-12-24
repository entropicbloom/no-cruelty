"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryGlyph } from "../../components/Animals";
import { FishSigns } from "../../components/FishSigns";
import { GRADE_TEXT, bandOf, getCategory, welfareScore, type AnimalKey, type ProductKey, type StoreId } from "../../lib/base";
import { search, type SearchIndex, type SearchItem } from "../../lib/search";

const GROUPS = ["Fleisch", "Milch und Eier", "Fisch", "Fertigprodukte", "Süsses"] as const;
const TILE =
  "flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-white px-1.5 pb-3 pt-4 text-center shadow-[0_1px_0_#cdd4c6] active:translate-y-px active:shadow-none";
/** Products shown before «Alle anzeigen» */
const FIRST = 12;

export default function CategoryPicker({ store, index }: { store: StoreId; index: SearchIndex }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const typed = q.trim().length > 0;
  const r = useMemo(() => search(index, q), [index, q]);
  const items = all ? r.items : r.items.slice(0, FIRST);

  return (
    <>
      <label className="mt-7 block">
        <span className="sr-only">Produkt, Marke oder Label suchen</span>
        <span className="flex items-center gap-3 border-b-2 border-ink pb-2 focus-within:border-b-[3px] focus-within:pb-[7px]">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="shrink-0">
            <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m13 13 5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAll(false);
            }}
            type="search"
            autoComplete="off"
            placeholder="Brie, Salami, Ramen, Naturafarm …"
            className="search-input w-full bg-transparent text-[18px] outline-none placeholder:text-muted/60 focus-visible:outline-none"
          />
        </span>
      </label>

      {!typed &&
        GROUPS.map((g) => {
          const inGroup = r.cats.filter((c) => c.group === g);
          if (!inGroup.length) return null;
          return (
            <section key={g} className="mt-9">
              <h2 className="text-[15px] font-medium text-muted">{g}</h2>
              <ul className="mt-3 grid grid-cols-3 gap-2.5">
                {inGroup.map((c) => (
                  <Tile key={c.id} href={`/${store}/${c.id}`} name={c.name} animal={c.animal} product={c.product} />
                ))}
              </ul>
            </section>
          );
        })}

      {typed && r.corrected && (
        <p className="mt-7 text-[15px] text-muted" aria-live="polite">
          Nichts zu «{q.trim()}». Ähnlich geschrieben:
        </p>
      )}

      {typed && r.cats.length + r.sorts.length > 0 && (
        <section className={r.corrected ? "mt-5" : "mt-9"}>
          <h2 className="text-[15px] font-medium text-muted">Ranglisten</h2>
          <ul className="mt-3 grid grid-cols-3 gap-2.5">
            {r.sorts.map(({ sort, cat }) => (
              <Tile key={sort.id} href={`/${store}/${sort.id}`} name={sort.name} animal={cat.animal} product={sort.product ?? cat.product} />
            ))}
            {r.cats.map((c) => (
              <Tile key={c.id} href={`/${store}/${c.id}`} name={c.name} animal={c.animal} product={c.product} />
            ))}
          </ul>
        </section>
      )}

      {typed && items.length > 0 && (
        <section className="mt-9">
          <h2 className="text-[15px] font-medium text-muted">Produkte und Labels</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {items.map((it) => (
              <li key={it.id}>
                <Link href={`/${store}/${it.cat}#${it.id}`} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block text-[17px] font-medium leading-snug">{it.label}</span>
                    {it.f && <FishSigns code={it.f} />}
                    <span className="block text-[13px] text-muted">{getCategory(it.cat)?.name}</span>
                  </span>
                  <Score it={it} />
                </Link>
              </li>
            ))}
          </ul>
          {r.items.length > items.length && (
            <button type="button" onClick={() => setAll(true)} className="mt-3 text-[15px] underline decoration-line underline-offset-2">
              Alle {r.items.length} anzeigen
            </button>
          )}
        </section>
      )}

      {typed && !r.cats.length && !r.sorts.length && !r.items.length && (
        <p className="mt-9 text-[16px] text-muted">
          Zu «{q.trim()}» haben wir bei diesem Laden nichts erfasst. Versuche es mit der Sorte oder dem Tier, zum Beispiel «Brie» oder
          «Poulet».
        </p>
      )}
    </>
  );
}

function Tile({ href, name, animal, product }: { href: string; name: string; animal: AnimalKey; product?: ProductKey }) {
  return (
    <li>
      <Link href={href} className={TILE}>
        <CategoryGlyph animal={animal} product={product} size={54} />
        <span lang="de" className="hyphens-auto text-[13.5px] font-medium leading-tight">
          {name}
        </span>
      </Link>
    </li>
  );
}

/** Welfare score of a hit in the same signs as on the ranking: «≥» floor, «≈» estimate, «?» not rated. */
export function Score({ it }: { it: SearchItem }) {
  if (it.k === "plant") return <span className="w-24 shrink-0 text-right text-[13px] leading-tight text-muted">ohne tierische Zutat</span>;
  if (it.f) return null; // farmed fish: signs under the name instead
  if (it.k === "none" || it.p == null) return <span className="shrink-0 text-[15px] text-ink/40">?</span>;
  return (
    <span className="shrink-0 text-[19px] font-semibold tabular-nums" style={{ color: GRADE_TEXT[it.g ?? bandOf(it.p)] }}>
      {it.k === "floor" ? "≥" : it.k === "estimate" ? "≈" : ""}
      {welfareScore(it.p)}
    </span>
  );
}
