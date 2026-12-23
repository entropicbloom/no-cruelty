"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { readBarcode } from "@/lib/barcode";
import { byBarcode, candidateLine, candidates, findProducts, settled, sureByName, withChoice, SURE, type OtherArticles, type PackText, type ProductHit, type ProductResult, type ScanProduct } from "@/lib/products";
import type { IdentifyResult, LookupMatch } from "@/lib/types";
import { CameraIcon } from "../components/Animals";
import { LabelLogo } from "../components/LabelLogo";
import { Rail } from "../components/Rail";
import { STORE_LOGO } from "../components/StoreLogos";
import { ScoreBox } from "../components/ScoreBox";
import { CATEGORIES, GRADE_NAMES, GRADE_TEXT, STORES, getCategory, getStore, welfareScore, type Grade, type StoreId } from "../lib/base";

const A = "underline decoration-line underline-offset-2 hover:decoration-ink";
const asGrade = (tier: string): Grade | null => (tier in GRADE_NAMES ? (tier as Grade) : null);
/** All known articles, about 0.4 MB compressed: loaded with the first photo only. */
const loadIndex = async () => {
  const [products, others] = await Promise.all([import("@/data/scan-products.json"), import("@/data/scan-others.json")]);
  return { products: products.default as unknown as ScanProduct[], others: others.default as OtherArticles };
};
/** What is known about the photo; the search runs over it again when the visitor names the shop. */
interface Found {
  index: Awaited<ReturnType<typeof loadIndex>>;
  pack: PackText;
  /** null when the barcode was enough and no photo was sent */
  photo: IdentifyResult | null;
  /** the name stands for the barcode in Open Food Facts */
  openFood?: boolean;
  /** a barcode nobody knows, and nothing else to read */
  unknownCode?: boolean;
}
const EMPTY = { products: [] as ScanProduct[], others: {} as OtherArticles };
/** Name and brand of a barcode we have no entry for (public/strichcodes, from Open Food Facts). */
async function nameOf(barcode: string): Promise<PackText | null> {
  const key = barcode.replace(/^0+/, "");
  try {
    const res = await fetch(`/strichcodes/${key.slice(-2)}.json`);
    const hit = res.ok ? ((await res.json()) as Record<string, [string, string]>)[key] : null;
    return hit ? { name: hit[0], brand: hit[1] || null } : null;
  } catch {
    return null;
  }
}
/** The second look: a small model picks one of the closest articles. null: no answer, the names decide. */
async function secondLook(pack: PackText, lines: string[]): Promise<number | null> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const { shop, brand, name, nameDe, words, labels } = pack;
    const res = await fetch("/api/choose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pack: { shop, brand, name, nameDe, words, labels }, candidates: lines }),
      signal: abort.signal,
    });
    const choice = res.ok ? (await res.json()).choice : null;
    return typeof choice === "number" ? choice : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
const categoryOf = (productType: string) => CATEGORIES.find((c) => c.id === productType);

export default function Scanner() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Found | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [shop, setShop] = useState<StoreId | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  /** Answers of the second look for this result, per chosen shop: the shop changes the list. */
  const [looks, setLooks] = useState<{ of: Found | null; choice: Partial<Record<StoreId | "", number | null>> }>({ of: null, choice: {} });

  // the shop stays chosen for the next pack
  useEffect(() => {
    try {
      setShop((getStore(localStorage.getItem("laden") ?? "")?.id as StoreId) ?? null);
    } catch {
      // storage switched off
    }
  }, []);
  function choose(id: StoreId) {
    const next = id === shop ? null : id;
    setShop(next);
    try {
      if (next) localStorage.setItem("laden", next);
      else localStorage.removeItem("laden");
    } catch {
      // storage switched off
    }
  }
  const names = useMemo(() => {
    if (!result) return null;
    const find = (inShop: StoreId | null) => findProducts(result.index.products, result.index.others, { ...result.pack, inShop });
    const inShop = find(shop);
    // without a photo there is nothing to fall back on: a shop that lacks the product must not empty the result
    return inShop.by || result.photo ? inShop : find(null);
  }, [result, shop]);

  // after a photo, and only when the names leave it open: ask for a second look at the closest articles
  const list = useMemo(() => {
    if (!result?.photo || !names || settled(names)) return [];
    return candidates(result.index.products, result.index.others, { ...result.pack, inShop: shop });
  }, [result, names, shop]);
  const choice = looks.of === result ? looks.choice[shop ?? ""] : undefined;
  const looking = list.length > 0 && choice === undefined;
  useEffect(() => {
    if (!result || !looking) return;
    let stale = false;
    void secondLook({ ...result.pack, shop: shop ?? result.pack.shop }, list.map(candidateLine)).then((n) => {
      if (!stale) setLooks((l) => ({ of: result, choice: { ...(l.of === result ? l.choice : {}), [shop ?? ""]: n } }));
    });
    return () => {
      stale = true;
    };
  }, [result, looking, list, shop]);
  const products = names && !looking ? withChoice(names, list, choice ?? null) : null;

  // the result sits below the photo: bring it into view, once per photo
  const shown = useRef<Found | null>(null);
  useEffect(() => {
    if (!result || looking || shown.current === result) return;
    shown.current = result;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result, looking]);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const { url: resized } = await resizeImage(dataUrl, 1280);
      setPreview(resized);
      // without the index (bad connection) the labels on the pack still give a rating
      const index = await loadIndex().catch(() => EMPTY);
      // a barcode we know settles it on the phone, the photo is not sent anywhere
      const barcode = index.products.length > 0 ? await readBarcode((await resizeImage(dataUrl, 2000)).pixels) : null;
      if (barcode && byBarcode(index.products, barcode).length) {
        setResult({ index, pack: { barcode }, photo: null });
        return;
      }
      const named = barcode ? await nameOf(barcode) : null;
      if (named) {
        const pack = { ...named, inShop: shop };
        if (sureByName(pack, findProducts(index.products, index.others, pack))) {
          setResult({ index, pack: named, photo: null, openFood: true });
          return;
        }
      }
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: resized }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.pack) throw new Error(json.error ?? "Das Foto konnte nicht ausgewertet werden.");
      const photo = json as IdentifyResult;
      const legible = !!(photo.pack.name || photo.pack.nameDe);
      setResult({ index, pack: legible || !named ? photo.pack : named, photo, openFood: !legible && !!named, unknownCode: !!barcode && !legible && !named });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <ShopPicker shop={shop} onPick={choose} />
      <CameraPanel busy={busy} preview={preview} onPick={() => fileRef.current?.click()} />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = "";
        }}
      />

      {(busy || looking) && <Notice>Foto wird ausgewertet …</Notice>}
      {error && <Notice error>{error}</Notice>}
      {result && products && (
        <div ref={resultRef} className="scroll-mt-4">
          <FoundPanel products={products} found={result} />
        </div>
      )}
    </div>
  );
}

function ShopPicker({ shop, onPick }: { shop: StoreId | null; onPick: (id: StoreId) => void }) {
  return (
    <div role="group" aria-label="Laden wählen" className="flex flex-col gap-2">
      <p className="text-[14px] font-medium">Wo bist du?</p>
      <div className="grid grid-cols-5 gap-2">
        {STORES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={shop === s.id}
            onClick={() => onPick(s.id)}
            className={`flex h-12 items-center justify-center rounded-xl border-2 bg-white px-1.5 ${shop === s.id ? "border-ink" : `border-line ${shop ? "opacity-50" : ""}`}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={STORE_LOGO[s.id]} alt={s.name} className="max-h-[26px] max-w-full object-contain" />
          </button>
        ))}
      </div>
    </div>
  );
}

function CameraPanel({ busy, preview, onPick }: { busy: boolean; preview: string | null; onPick: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={onPick}
        disabled={busy}
        className="flex aspect-[4/3] flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed border-ink/25 bg-white text-[16px] font-medium disabled:opacity-50"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Fotografierte Packung" className="h-full w-full object-cover" />
        ) : (
          <>
            <CameraIcon size={56} />
            Packung fotografieren
            <span className="max-w-[26ch] text-center text-[13px] font-normal text-muted">
              Vorderseite mit Produktname, oder den Strichcode
            </span>
          </>
        )}
      </button>
      {preview && (
        <button
          onClick={onPick}
          disabled={busy}
          className="rounded-2xl bg-ink py-3 text-[15px] font-medium text-paper disabled:opacity-40"
        >
          Neues Foto
        </button>
      )}
      <p className="text-[12px] leading-snug text-muted">
        Die Erkennung kann sich irren. Im Zweifel in der{" "}
        <Link href="/" className={A}>
          Rangliste deines Ladens
        </Link>{" "}
        nachsehen.
      </p>
    </div>
  );
}

function Notice({ children, error }: { children: React.ReactNode; error?: boolean }) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-4 text-[14px] ${error ? "text-[#8c2722]" : "text-muted"}`}>
      {children}
    </div>
  );
}

function FoundPanel({ products, found: { photo, openFood, unknownCode } }: { products: ProductResult; found: Found }) {
  const { hits, other, by, near } = products;
  if (!hits.length && !other) {
    if (unknownCode)
      return (
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
          <h2 className="text-[17px] font-medium">Strichcode noch nicht erfasst</h2>
          <p className="text-[14px] leading-snug text-muted">Fotografiere die Vorderseite der Packung, dann sucht die App nach Marke und Name.</p>
        </div>
      );
    return (
      photo && (
        <div className="flex flex-col gap-3">
          <ResultPanel result={photo} />
          {near && near.length > 0 && (
            <>
              <h2 className="mt-2 text-[15px] font-medium text-muted">Kein Artikel passt sicher. Ist es einer davon?</h2>
              {near.map((h) => (
                <ProductCard key={h.product.id} hit={h} />
              ))}
            </>
          )}
        </div>
      )
    );
  }
  const [first, ...rest] = other ? [null, ...hits] : hits;
  return (
    <div className="flex flex-col gap-3">
      {first ? (
        <ProductCard hit={first} big sure={by === "barcode"} />
      ) : (
        <div className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-4">
          <h2 className="text-[17px] font-medium leading-snug">{other!.article}</h2>
          <p className="text-[14px] text-muted">{getStore(other!.store)?.name}, keine Bewertung erfasst</p>
        </div>
      )}
      {openFood && (
        <p className="px-1 text-[12px] leading-snug text-muted">
          Name zum Strichcode aus{" "}
          <a href="https://ch.openfoodfacts.org/" target="_blank" rel="noreferrer" className={A}>
            Open Food Facts
          </a>
          , danach gesucht. Sicherer ist ein Foto der Vorderseite.
        </p>
      )}
      {rest.length > 0 && (
        <>
          <h2 className="mt-2 text-[15px] font-medium text-muted">{by === "barcode" ? "Auch hier erfasst" : "Oder eines davon?"}</h2>
          {rest.map((h) => h && <ProductCard key={h.product.id} hit={h} />)}
        </>
      )}
      {other && photo && photo.matches.length > 0 && (
        <>
          <h2 className="mt-2 text-[15px] font-medium text-muted">Label auf der Packung</h2>
          <MatchCard match={photo.matches[0]} />
        </>
      )}
    </div>
  );
}

/** A product of the rankings: leads to its place there, with sources and notes. */
function ProductCard({ hit, big, sure }: { hit: ProductHit; big?: boolean; sure?: boolean }) {
  const p = hit.product.k === "none" ? { ...hit.product, p: undefined, a: undefined, g: undefined } : hit.product;
  const cat = getCategory(p.c);
  const floor = p.k === "floor", estimate = p.k === "estimate";
  const value = p.p != null ? welfareScore(p.p) / 100 : p.a != null ? p.a / 10 : null;
  const word = p.g
    ? `${floor ? "mindestens " : ""}${GRADE_NAMES[p.g]}`
    : estimate ? "Schätzung" : p.k === "plant" ? "Ohne tierische Zutaten" : value == null ? "Keine Tierwohl-Bewertung" : floor ? "Mindestwert" : null;
  const body = (
    <>
      <ScoreBox grade={p.g} points={p.p} aliScore={p.a} floor={floor} estimate={estimate} big={big} />
      <span className="min-w-0 flex-1">
        <span className={`block font-medium leading-snug ${big ? "text-[19px]" : "text-[16.5px]"}`}>{hit.article}</span>
        {hit.article !== p.l && <span className="block text-[13px] leading-snug text-muted">{p.l}</span>}
        <span className="mt-0.5 block text-[13.5px]">
          {word && <span className="font-medium" style={{ color: p.g ? GRADE_TEXT[p.g] : undefined }}>{word}, </span>}
          <span className="text-muted">
            {getStore(p.s)?.name}, {cat?.name}
          </span>
        </span>
        {value != null && cat && (
          <span className="mt-1 block">
            <Rail animal={cat.animal} frac={value} floor={floor} estimate={estimate} kind={p.p == null ? "ali" : "sts"} size={24} />
          </span>
        )}
        {big && !sure && (hit.score < SURE || !hit.brand) && <span className="mt-1 block text-[13px] text-muted">Ungefährer Treffer. Bitte mit der Packung vergleichen.</span>}
        <span className="mt-1 block text-[13px] text-muted">
          {p.gone ? (
            <>
              Zurzeit nicht im Online-Sortiment des Ladens gefunden.
              {value != null && p.r && ` Bewertet als ${p.r}.`} {big && p.t}
              {p.u && (
                <>
                  {" "}
                  <a href={p.u} target="_blank" rel="noreferrer" className={A}>
                    Quelle
                  </a>
                </>
              )}
            </>
          ) : <span className="underline decoration-line underline-offset-2">Begründung und Quellen</span>}
        </span>
      </span>
      <LabelLogo item={{ label: p.l }} size={big ? 40 : 34} />
    </>
  );
  const box = `flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-[0_1px_0_#cdd4c6] ${big ? "border-ink/30" : "border-line"}`;
  return p.gone ? <div className={box}>{body}</div> : <Link href={`/${p.s}/${p.c}#${p.id}`} className={box}>{body}</Link>;
}

function ResultPanel({ result }: { result: IdentifyResult }) {
  if (result.matches.length === 0) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-[17px] font-medium">Keine Bewertung gefunden</h2>
        <p className="text-[14px] leading-snug text-muted">
          {result.productTypeDe
            ? `Erkannt als ${result.productTypeDe}, aber kein bewertetes Label.`
            : "Kein Fleisch, keine Eier und keine Milch erkannt, oder das Label ist nicht bewertet."}{" "}
          Versuche ein neues Foto oder sieh in der{" "}
          <Link href="/" className={A}>
            Rangliste deines Ladens
          </Link>{" "}
          nach.
        </p>
        {result.detectedLabels.length > 0 && (
          <p className="text-[13px] text-muted">Erkannt: {result.detectedLabels.join(", ")}</p>
        )}
      </div>
    );
  }

  const [primary, ...others] = result.matches;
  return (
    <div className="flex flex-col gap-3">
      <MatchCard match={primary} big />
      {others.length > 0 && (
        <>
          <h2 className="mt-2 text-[15px] font-medium text-muted">
            {others.length === 1 ? "Könnte auch sein" : "Könnte auch einer davon sein"}
          </h2>
          {others.map((m, i) => (
            <MatchCard key={i} match={m} />
          ))}
        </>
      )}
    </div>
  );
}

function MatchCard({ match, big }: { match: LookupMatch; big?: boolean }) {
  const grade = asGrade(match.tier.key);
  const points = match.entry.metrics?.points;
  const floor = !!match.entry.floor;
  const cat = categoryOf(match.entry.productType);
  return (
    <details className={`group rounded-2xl border bg-white shadow-[0_1px_0_#cdd4c6] ${big ? "border-ink/30" : "border-line"}`} open={big}>
      <summary className="flex cursor-pointer items-center gap-3 p-3">
        <ScoreBox grade={grade} points={points} floor={floor} big={big} />
        <span className="min-w-0 flex-1">
          <span className={`block font-medium leading-snug ${big ? "text-[19px]" : "text-[16.5px]"}`}>{match.entry.label}</span>
          <span className="mt-0.5 block text-[13.5px] font-medium" style={{ color: grade ? GRADE_TEXT[grade] : undefined }}>
            {grade ? `${floor ? "mindestens " : ""}${GRADE_NAMES[grade]}` : match.tier.label}
            {cat && <span className="font-normal text-muted">, {cat.name}</span>}
          </span>
          {typeof points === "number" && cat && (
            <span className="mt-1 block">
              <Rail animal={cat.animal} frac={welfareScore(points) / 100} floor={floor} size={24} />
            </span>
          )}
        </span>
        <LabelLogo item={match.entry} size={big ? 40 : 34} />
      </summary>
      <div className="space-y-2 border-t border-line px-4 pb-4 pt-3 text-[14.5px] leading-snug">
        {typeof points === "number" && (
          <p>
            Tierwohl-Wert {floor ? "mindestens " : ""}
            {welfareScore(points)} von 100 ({floor ? "höchstens " : ""}
            {points} fehlende Punkte bis zur STS-Bestwertung).
          </p>
        )}
        {match.entry.notes && <p className="text-muted">{match.entry.notes}</p>}
        {match.entry.caveat && <p className="text-muted">{match.entry.caveat}</p>}
        {match.matchScore < 0.95 && (
          <p className="text-[13px] text-muted">
            Ungefährer Treffer für «{match.matchedLabel}». Bitte Packung prüfen.
          </p>
        )}
        <p className="text-[13px] text-muted">
          Quelle:{" "}
          {(match.entry.citations?.length ? match.entry.citations : [{ title: match.source.name, url: match.source.url }]).map(
            (c, i) => (
              <span key={c.url}>
                {i > 0 && ", "}
                <a href={c.url} target="_blank" rel="noreferrer" className={A}>
                  {c.title}
                </a>
              </span>
            ),
          )}
        </p>
      </div>
    </details>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function resizeImage(dataUrl: string, maxDim: number): Promise<{ url: string; pixels: ImageData }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas not available"));
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ url: canvas.toDataURL("image/jpeg", 0.85), pixels: ctx.getImageData(0, 0, w, h) });
    };
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = dataUrl;
  });
}
