"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryGlyph } from "../../components/Animals";
import { CATEGORIES, GRADE_TEXT, GRADE_NAMES, type StoreId, getCategory, itemsFor, norm, rank } from "../../lib/shop";

const GROUPS = ["Fleisch", "Milch und Eier", "Fisch", "Fertigprodukte"] as const;

export default function CategoryPicker({ store }: { store: StoreId }) {
  const [q, setQ] = useState("");
  const storeItems = useMemo(() => itemsFor(store), [store]);
  const present = useMemo(() => new Set(storeItems.map((i) => i.category)), [storeItems]);

  const nq = norm(q);
  const matches = (text: string) => norm(text).includes(nq) || (nq.length >= 3 && nq.includes(norm(text)));
  const cats = CATEGORIES.filter((c) => present.has(c.id)).filter(
    (c) => !nq || matches(c.name) || c.keywords.some(matches),
  );
  const labelHits = nq.length >= 2 ? rank(storeItems.filter((i) => norm(i.label).includes(nq))).slice(0, 10) : [];

  return (
    <>
      <label className="mt-7 block">
        <span className="sr-only">Produkt oder Label suchen</span>
        <span className="flex items-center gap-3 border-b-2 border-ink pb-2 focus-within:border-b-[3px] focus-within:pb-[7px]">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="shrink-0">
            <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m13 13 5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            autoComplete="off"
            placeholder="Hackfleisch, Mozzarella, Naturafarm …"
            className="search-input w-full bg-transparent text-[18px] outline-none placeholder:text-muted/60 focus-visible:outline-none"
          />
        </span>
      </label>

      {GROUPS.map((g) => {
        const inGroup = cats.filter((c) => c.group === g);
        if (!inGroup.length) return null;
        return (
          <section key={g} className="mt-9">
            <h2 className="text-[15px] font-medium text-muted">{g}</h2>
            <ul className="mt-3 grid grid-cols-3 gap-2.5">
              {inGroup.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/${store}/${c.id}`}
                    className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-white px-1.5 pb-3 pt-4 text-center shadow-[0_1px_0_#cdd4c6] active:translate-y-px active:shadow-none"
                  >
                    <CategoryGlyph animal={c.animal} product={c.product} size={54} />
                    <span className="text-[13.5px] font-medium leading-tight">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {labelHits.length > 0 && (
        <section className="mt-9">
          <h2 className="text-[15px] font-medium text-muted">Labels und Marken</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {labelHits.map((it) => (
              <li key={it.id}>
                <Link href={`/${store}/${it.category}#${it.id}`} className="flex items-baseline justify-between gap-3 py-3">
                  <span>
                    <span className="block text-[17px] font-medium leading-snug">{it.label}</span>
                    <span className="block text-[13px] text-muted">{getCategory(it.category)?.name}</span>
                  </span>
                  {it.grade && (
                    <span className="shrink-0 text-[14px] font-medium" style={{ color: GRADE_TEXT[it.grade] }}>
                      {it.kind === "floor" ? "mind. " : ""}
                      {GRADE_NAMES[it.grade]}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {nq && !cats.length && !labelHits.length && (
        <p className="mt-9 text-[16px] text-muted">
          Zu «{q}» gibt es bei diesem Laden nichts. Versuche es mit dem Tier, zum Beispiel «Rind» oder «Poulet».
        </p>
      )}
    </>
  );
}
