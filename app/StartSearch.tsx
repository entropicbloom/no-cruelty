"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { ScanProduct } from "@/lib/products";
import { AllOf, Suggest } from "../components/Compare";
import { STORE_LOGO } from "../components/StoreLogos";
import { betterElsewhere, betterOption } from "../lib/better";
import { linkTo, offerOf, standing } from "../lib/compare";
import { getStore, norm, titleOf, type StoreId } from "../lib/base";
import { searchIn, type SearchIndex, type SearchItem } from "../lib/search";
import { useShop } from "../lib/useShop";
import { FishSigns } from "../components/FishSigns";
import { Score } from "./[store]/CategoryPicker";

const FIRST = 8;
type Item = SearchItem & { s: StoreId };

/** What was typed, and whether the other shops were asked for, for the way back from a product */
let lastQuery = "";
let lastWide = "";

/** Text search in the chosen shop, else over all of them. The index is that of the scanner (about 0.4 MB compressed), loaded when the field is used. */
export default function StartSearch() {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [products, setProducts] = useState<ScanProduct[]>([]);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState(lastQuery);
  const [all, setAll] = useState(false);
  const shop = useShop();
  /** the words and the shop for which the visitor asked for the other shops too */
  const [wide, setWide] = useState(lastWide);
  const listRef = useRef<HTMLUListElement | null>(null);
  const boxRef = useRef<HTMLElement | null>(null);
  // once used on a phone, the page is long enough for the field to stand at the top
  const [used, setUsed] = useState(false);
  /** On a phone the keyboard covers the lower half: the field goes to the top, the hits below it. */
  function toTop() {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    setUsed(true);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => boxRef.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" }), 50);
  }
  const query = useDeferredValue(q);
  const typed = query.trim().length > 1;

  async function load() {
    if (index) return;
    try {
      const products = (await import("@/data/scan-products.json")).default as unknown as ScanProduct[];
      const value = (p: ScanProduct) => p.p ?? (p.f === "++" ? 60 : p.f ? 61 : 99); // farmed fish has no value
      setProducts(products.filter((p) => !p.gone));
      const items: Item[] = products
        .filter((p) => !p.gone)
        .sort((x, y) => value(x) - value(y))
        .map((p) => ({ id: p.id, s: p.s, cat: p.c, label: p.l, t: norm((p.n ?? []).join(" ")), k: p.k, g: p.g, p: p.p, f: p.f }));
      setIndex({ cats: {}, sorts: {}, items });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  useEffect(() => {
    lastQuery = q;
    lastWide = wide;
    if (q) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, wide]);
  const found = useMemo(() => (index && typed ? searchIn(index, shop, query) : null), [index, typed, shop, query]);
  const key = `${shop} ${query}`;
  const others = found?.elsewhere && wide !== key ? found.elsewhere.items.length : 0;
  const r = found && (found.elsewhere && !others ? found.elsewhere : found.here);
  const items = (r?.items ?? []) as Item[];
  const name = shop && getStore(shop)?.name;
  // what the scan says about a product too: one with a higher value than the first hit, unless the hits show it already
  const first = useMemo(() => (items[0] ? products.find((p) => p.id === items[0].id) : undefined), [items, products]);
  const at = useMemo(() => (first ? standing(products, first) : null), [first, products]);
  // with a shop chosen everything stays there
  const own = useMemo(() => (first ? betterOption(products, first) : null), [first, products]);
  const offer = useMemo(() => {
    const b = own ?? (first && !shop ? betterElsewhere(products, first) : null);
    return b && first && !items.slice(0, FIRST).some((i) => i.id === b.product.id) ? { ...offerOf(b, first.l), shop: b.product.s === first.s ? undefined : getStore(b.product.s)!.name } : null;
  }, [first, own, items, products, shop]);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  /** the article that was typed, where the entry's name does not say it: «Bio Weiderind Hackfleisch» */
  const meant = (it: Item) => {
    const toks = norm(r?.corrected ?? query).split(" ").filter(Boolean), says = (t: string) => toks.every((w) => norm(t).includes(w));
    return says(it.label) ? undefined : byId.get(it.id)?.n?.find((n) => titleOf(n, it.label) === n && says(n));
  };
  // the logo says nothing new when every hit is from the chosen shop
  const logos = !shop || r !== found?.here;

  return (
    <section ref={boxRef} aria-label="Suche" className={`scroll-mt-3 ${used ? "max-lg:min-h-[100svh]" : ""}`}>
      <label className="flex items-center gap-3 border-b-2 border-ink pb-2">
        <span className="sr-only">Produkt, Marke oder Label suchen</span>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="shrink-0">
          <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m13 13 5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={q}
          onFocus={() => {
            void load();
            toTop();
          }}
          onChange={(e) => {
            if (!q && e.target.value) toTop();
            setQ(e.target.value);
            setAll(false);
          }}
          autoComplete="off"
          placeholder={name ? `Bei ${name} suchen` : "In allen Läden suchen"}
          className="search-input w-full bg-transparent text-[18px] outline-none lg:text-[22px] placeholder:text-muted"
        />
      </label>
      {typed && failed && <p className="mt-4 text-[15px] text-muted">Die Suche konnte nicht geladen werden. Bitte nochmals tippen.</p>}
      {others > 0 && (
        <p className="mt-4 text-[15px] text-muted">
          Bei {name} nichts zu «{query.trim()}».{" "}
          <button type="button" onClick={() => {
              setWide(key);
              // the button goes away: the list takes the focus
              requestAnimationFrame(() => listRef.current?.focus());
            }} className="py-1 text-ink underline decoration-line underline-offset-2">
            {others === 1 ? "Ein Treffer" : `${others} Treffer`} in anderen Läden
          </button>
        </p>
      )}
      {r && !others && items.length === 0 && <p className="mt-4 text-[15px] text-muted">Zu «{query.trim()}» haben wir nichts erfasst.</p>}
      {r?.corrected && items.length > 0 && <p className="mt-4 text-[15px] text-muted">{others ? "Ähnlich geschrieben:" : `Nichts zu «${query.trim()}». Ähnlich geschrieben:`}</p>}
      {items.length > 0 && (
        <ul ref={listRef} tabIndex={-1} aria-label="Treffer" className="mt-1 divide-y divide-line outline-none">
          {(all ? items.slice(0, 100) : items.slice(0, FIRST)).map((it) => (
            <li key={it.id}>
              <Link href={byId.has(it.id) ? linkTo(byId.get(it.id)!) : `/${it.s}/${it.cat}#${it.id}`} className="flex items-center gap-3 py-2.5">
                {logos && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={STORE_LOGO[it.s]} alt={getStore(it.s)?.name} className="h-5 w-12 shrink-0 object-contain object-left" />
                )}
                <span className="min-w-0 flex-1 text-[16.5px] font-medium leading-snug">
                  {it.label}
                  {meant(it) && <span className="block text-[13.5px] font-normal leading-snug text-muted">{meant(it)}</span>}
                  {it.f && <FishSigns code={it.f} />}
                </span>
                <Score it={it} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {first && (offer || (at && shop)) && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
          {offer && <Suggest offer={offer} plain head={`Höherer Wert als ${first.l}`} />}
          {at && shop && <AllOf store={first.s} view={at.view} name={at.name} plain={!offer} />}
        </div>
      )}
      {!all && items.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-2 text-[15px] underline decoration-line underline-offset-2">
          {items.length > 100 ? `100 von ${items.length} anzeigen` : `Alle ${items.length} anzeigen`}
        </button>
      )}
    </section>
  );
}
