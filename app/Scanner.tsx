"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SERVER } from "@/lib/app";
import { readBarcode } from "@/lib/barcode";
import { codeNames } from "@/lib/data";
import { byBarcode, candidateLine, candidates, contested, findProducts, hitSigns, packShop, saysVegan, packTitle, plantBrand, settled, sureByName, verdict, withChoice, type OtherArticles, type PackText, type ProductHit, type ProductResult, type ScanProduct, type Verdict } from "@/lib/products";
import { betterElsewhere, betterOption } from "@/lib/better";
import { PHOTO_BYTES, PHOTO_DAYS, reportMiss } from "@/lib/misses";
import { shownStanding, linkTo, offerOf, pageOf, standing } from "@/lib/compare";
import type { IdentifyResult, LookupMatch } from "@/lib/types";
import { AnimalGlyph, CameraIcon, SendIcon } from "../components/Animals";
import { FishSigns } from "@/components/FishSigns";
import ResultField, { FIELD_BOX, UnknownField } from "../components/ResultField";
import { BigAnimal } from "../components/BigAnimals";
import { LabelLogo, labelLogoFor } from "../components/LabelLogo";
import { AllOf, Arrow, BothRules, Position, Suggest } from "../components/Compare";
import { ScoreBox } from "../components/ScoreBox";
import { CATEGORIES, FIELD, GRADE_NAMES, OUR_CALL, VEGAN_FIELD, getStore, getView, ratedAnimal, welfareScore, type AnimalKey, type Grade, type StoreId, titleOf } from "../lib/base";
import { fishWithBoth, isFish } from "../lib/fish";
import gear from "@/data/gear.json";
import { useShop } from "../lib/useShop";
import LiveCamera, { canStream } from "./LiveCamera";
import ShopButtons from "./ShopButtons";
import { onField } from "../components/Field";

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
  /** the shop chosen when the photo was taken */
  at: StoreId | null;
  /** the text is partly borrowed from a barcode's name: a question at most */
  ask?: boolean;
  /** the name stands for the barcode in Open Food Facts */
  openFood?: boolean;
  /** the barcode is that of a product confirmed vegan (scripts/vegan.py) */
  vegan?: boolean;
  /** a barcode was read on the way to this result: it is not offered as the next step again */
  tried?: boolean;
  /** a barcode nobody knows, and nothing else to read */
  unknownCode?: boolean;
}
/** The last result, for the way back from a product: lost only with a reload. */
let last: { result: Found; preview: string | null; looks: Looks; picked: ProductHit | null } | null = null;
type Looks = { of: Found | null; choice: Partial<Record<StoreId | "", number | null>> };
/** A message for the visitor; everything else that goes wrong gets a general one. */
class Told extends Error {}
const HOLD = "Strichcode ins Bild halten";
const VEGAN = "Vegan. Hier ist kein Tier beteiligt.";
/** The filled camera; the lens in the colour of the field above */
const Camera = () => (
  <svg width="40" height="33" viewBox="0 0 58 48" aria-hidden className="shrink-0">
    <path d="M5 9h11l5-8h16l5 8h11a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" fill="currentColor" />
    <circle cx="29" cy="27" r="11.5" fill={FIELD.cow} />
  </svg>
);
const FRONT = "Vorderseite ins Bild halten";
const EMPTY = { products: [] as ScanProduct[], others: {} as OtherArticles };
/** Name and brand of a barcode we have no entry for (public/strichcodes, from Open Food Facts). */
async function nameOf(barcode: string): Promise<(PackText & { vegan?: boolean }) | null> {
  const key = barcode.replace(/^0+/, "");
  try {
    const hit = (await codeNames(key.slice(-2)))?.[key];
    return hit ? { name: hit[0], brand: hit[1] || null, vegan: !!hit[2] } : null;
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
    const res = await fetch(`${SERVER}/api/choose`, {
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

/** beside: on wide screens its parts are cells of the start page's grid, shops left, photo and result right */
export default function Scanner({ beside }: { beside?: boolean }) {
  const right = beside ? "lg:col-start-2" : "";
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Found | null>(() => last?.result ?? null);
  /** What is happening while the visitor waits, one line that changes */
  const [step, setStep] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(() => last?.preview ?? null);
  const shop = useShop();
  const fileRef = useRef<HTMLInputElement | null>(null);
  /** a barcode that did not settle it, and what Open Food Facts calls it: helps the photo of the front that follows */
  const openCode = useRef<{ code: string; named: PackText | null; picture?: string } | null>(null);
  /** the code being looked up right now */
  const pending = useRef<{ code: string; picture: string } | null>(null);
  /** counts openings and closings of the camera: a late answer belongs to its own opening only */
  const session = useRef(0);
  /** a picture from the phone's library; the other input opens its camera at once */
  const libraryRef = useRef<HTMLInputElement | null>(null);
  /** the line in the open camera, null: closed */
  const [live, setLive] = useState<string | null>(null);
  /** the camera cannot be used inside the page: take a photo with the phone's own camera */
  const [noLive, setNoLive] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);
  /** draws again once a photo is with us (sentPhotos) */
  const [, setSentCount] = useState(0);
  /** «Ist es eines davon?»: the one tapped, shown like any other result */
  const [picked, setPicked] = useState<{ of: Found; hit: ProductHit } | null>(() => (last?.picked ? { of: last.result, hit: last.picked } : null));
  /** Answers of the second look for this result, per chosen shop: the shop changes the list. */
  const [looks, setLooks] = useState<Looks>(() => last?.looks ?? { of: null, choice: {} });
  useEffect(() => {
    last = result && { result, preview, looks, picked: picked?.of === result ? picked.hit : null };
  }, [result, preview, looks, picked]);
  // the phone's way back leads from the picked product to the question again
  useEffect(() => {
    const back = () => setPicked(null);
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const photoRef = useRef<HTMLDivElement | null>(null);

  const names = useMemo(() => {
    if (!result) return null;
    const find = (inShop: StoreId | null) => findProducts(result.index.products, result.index.others, { ...result.pack, inShop });
    if (result.photo) return find(shop);
    // without a photo there is nothing to fall back on: a shop that lacks the product must not change or empty the result
    const holds = (r: ProductResult) => (result.openFood ? sureByName(result.pack, r) : r.by === "barcode");
    const here = find(shop);
    return holds(here) ? here : find(result.at);
  }, [result, shop]);

  // after a photo, and only when the names leave it open: ask for a second look at the closest articles
  const list = useMemo(() => {
    // vegan by mark and word: no value to look for
    if (!result?.photo || !names || settled(names) || saysVegan(result.pack)) return [];
    return candidates(result.index.products, result.index.others, { ...result.pack, inShop: shop });
  }, [result, names, shop]);
  const choice = looks.of === result ? looks.choice[shop ?? ""] : undefined;
  const looking = live == null && list.length > 0 && choice === undefined;
  useEffect(() => {
    if (!result || !looking) return;
    let stale = false;
    void secondLook({ ...result.pack, shop: packShop(result.pack) ?? shop ?? result.pack.shop }, list.map(candidateLine)).then((n) => {
      if (!stale) setLooks((l) => ({ of: result, choice: { ...(l.of === result ? l.choice : {}), [shop ?? ""]: n } }));
    });
    return () => {
      stale = true;
    };
  }, [result, looking, list, shop]);
  const products = useMemo(() => {
    if (!result || !names || looking) return null;
    const found = withChoice(names, list, choice ?? null);
    // a name taken from Open Food Facts was checked (sureByName)
    if (!result.photo && result.openFood) return { sure: true, hits: found.hits } as Verdict;
    const pack = { ...result.pack, inShop: result.photo || found.hits.some((h) => h.product.s === shop) ? shop : result.at };
    return verdict(result.index.products, result.index.others, pack, found, choice ?? null, { ask: result.ask || (list.length > 0 && choice == null) });
  }, [result, names, looking, list, choice, shop]);
  // while a new shop is being looked at, the old answer stays in its place, dimmed
  const held = useRef<{ of: Found; products: Verdict } | null>(null);
  if (result && products) held.current = { of: result, products };
  const answered = products ?? (held.current?.of === result ? held.current?.products : null);
  const view = result && answered && picked?.of === result ? ({ sure: true, hits: [picked.hit] } as Verdict) : answered;
  const sureByCode = names?.by === "barcode";
  const vegan = result?.vegan ? "code" : result?.photo && view && !(view.sure && view.hits.length) && saysVegan(result.pack, view.other?.article) ? "pack" : null;

  // a photographed product without any entry to offer: note brand and name, so that it can be added
  useEffect(() => {
    // without the index nothing can be found: that says nothing about the product
    if (!result?.photo || !result.index.products.length || !products || products.hits.length || saysVegan(result.pack)) return;
    const { brand, name, nameDe } = result.photo.pack;
    if (name || nameDe) reportMiss({ type: "name", brand: brand ?? "", name: name || nameDe!, shop: shop ?? "" });
  }, [result, products, shop]);

  // bring a new result into view, once per photo
  const shown = useRef<Found | null>(last?.result ?? null);
  useEffect(() => {
    if (!result || looking || shown.current === result) return;
    shown.current = result;
    // beside the search there is nothing to skip: move only if the result is out of sight
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: beside && matchMedia("(min-width: 1024px)").matches ? "nearest" : "start" });
  }, [result, looking, beside]);

  /** A barcode alone: the product, or null when it does not settle it. */
  async function byCode(index: Found["index"], code: string): Promise<{ found: Found | null; named: PackText | null }> {
    const pack = { barcode: code, inShop: shop }, known = findProducts(index.products, index.others, pack);
    // a weighing code without the shop leaves it open: then the pack is read too
    if (known.by === "barcode" && verdict(index.products, index.others, pack, known, null).sure)
      return { found: { index, pack: { barcode: code }, photo: null, at: shop }, named: null };
    const ours = byBarcode(index.products, code).length > 0;
    const named = ours ? null : await nameOf(code);
    const byName = named && { ...named, inShop: shop };
    if (!ours && named && (named.vegan || plantBrand(named.brand)) && !contested(code)) {
      reportMiss({ type: "code", code, shop: shop ?? "", answered: true });
      return { found: { index, pack: named, photo: null, at: shop, openFood: true, vegan: true }, named };
    }
    const answered = !!byName && !contested(code) && sureByName(byName, findProducts(index.products, index.others, byName));
    if (!ours) reportMiss({ type: "code", code, shop: shop ?? "", answered });
    return { found: answered ? { index, pack: named!, photo: null, at: shop, openFood: true } : null, named };
  }

  /** The open camera has read a barcode: the product at once, else ask for the front with the camera still open. */
  async function handleCode(code: string, picture: string): Promise<boolean> {
    // each code counts anew: a slow answer to the one before must not overwrite it
    const mine = ++session.current;
    openCode.current = null;
    pending.current = { code, picture };
    setLive("Strichcode erkannt");
    const index = await loadIndex().catch(() => null);
    const { found, named } = index ? await byCode(index, code) : { found: null, named: null };
    if (mine !== session.current) return true;
    pending.current = null;
    if (!index) {
      setLive("Keine Verbindung. Bitte nochmals versuchen.");
      return false;
    }
    if (found) {
      closeLive();
      setPreview(picture);
      setResult(found);
      return true;
    }
    openCode.current = { code, named, picture };
    const ours = byBarcode(index.products, code).length > 0;
    setLive(ours && !shop ? "Strichcode erkannt. Wähl den Laden oder fotografier die Vorderseite." : ours && byBarcode(index.products, code).some((p) => p.s === shop) ? "Strichcode erkannt. Fotografier noch die Vorderseite." : "Diesen Strichcode kennen wir noch nicht. Fotografier die Vorderseite.");
    return true;
  }
  function closeLive() {
    session.current++;
    pending.current = null;
    setLive(null);
  }
  // goods sold by weight: the shop tells whose code it is, so choosing it may already settle it
  useEffect(() => {
    const open = pending.current ?? openCode.current;
    if (live != null && open?.picture) void handleCode(open.code, open.picture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop]);
  // the camera replaces the button and the other way round: the focus stays there
  const wasLive = useRef(false);
  useEffect(() => {
    if (wasLive.current && live == null) photoRef.current?.querySelector("button")?.focus({ preventScroll: true });
    wasLive.current = live != null;
  }, [live]);

  // Camera and photo stand at the top of the page. Only once they are drawn: the big field above them goes away in the same step.
  const scanning = live != null || busy;
  useEffect(() => {
    if (scanning) window.scrollTo(0, 0);
  }, [scanning]);

  async function handleFile(file: File) {
    return handlePicture(fileToDataUrl(file));
  }
  async function handlePicture(picture: string | Promise<string>) {
    closeLive();
    setBusy(true);
    setStep("Suche den Strichcode");
    setError(null);
    setResult(null);
    setPreview(null);
    // only for the photo right after the barcode
    const before = openCode.current;
    openCode.current = null;
    try {
      const dataUrl = await picture;
      const { url: resized } = await resizeImage(dataUrl, 1280);
      setPreview(resized);
      // without the index (bad connection) the labels on the pack still give a rating
      const index = await loadIndex().catch(() => EMPTY);
      // a barcode we know settles it on the phone, the photo is not sent anywhere
      const seen = index.products.length > 0 ? await readBarcode((await resizeImage(dataUrl, 2000)).pixels) : null;
      const { found, named } = seen && seen !== before?.code ? await byCode(index, seen) : { found: null, named: seen ? before!.named : null };
      if (found) return setResult(found);
      // a code from before may belong to another pack: it is never taken over. Only the brand helps to search, for a question at most
      const barcode = seen, borrowed = !seen || seen === before?.code ? before?.named?.brand ?? null : null;
      setStep("Lese die Packung");
      const res = await fetch(`${SERVER}/api/identify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: resized }),
        signal: AbortSignal.timeout?.(35000),
      }).catch(() => {
        throw new Told(navigator.onLine ? "Keine Verbindung. Bitte nochmals versuchen." : "Ohne Verbindung geht nur der Strichcode, nicht das Foto der Packung.");
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 429) throw new Told("Heute wurden sehr viele Fotos gelesen, morgen geht es wieder. Strichcode und Suche gehen weiter.");
      if (!res.ok || !json.pack) throw new Error(json.error ?? String(res.status));
      const photo = json as IdentifyResult;
      const legible = !!(photo.pack.name || photo.pack.nameDe);
      const brand = photo.pack.brand ? null : named?.brand ?? borrowed;
      const read = { ...photo.pack, barcode: photo.pack.barcode ?? barcode };
      const pack = legible || !named ? { ...read, brand: photo.pack.brand ?? brand } : named;
      if (!legible && barcode) openCode.current = { code: barcode, named };
      setResult({ index, pack, photo, at: shop, ask: !!brand || (!legible && !!named), openFood: !legible && !!named, tried: !!(seen || before?.code), unknownCode: !!barcode && !legible && !byBarcode(index.products, barcode).length });
    } catch (e) {
      console.error(e);
      setError(e instanceof Told ? e.message : "Das Foto konnte nicht ausgewertet werden. Bitte nochmals versuchen.");
      requestAnimationFrame(() => photoRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    } finally {
      setBusy(false);
    }
  }

  const waiting = busy || looking;
  const open = (front: boolean) => {
    if (waiting) return;
    // only «Vorderseite fotografieren» goes on with the code just asked about
    if (!front) openCode.current = null;
    // in the apps not the input that opens the camera: Android does nothing with it once the camera was refused
    if (noLive || !canStream()) return (process.env.NEXT_PUBLIC_APP ? libraryRef : fileRef).current?.click();
    setError(null);
    session.current++;
    setLive(front ? FRONT : HOLD);
    void loadIndex().catch(() => {});
  };
  const pick = () => open(false);
  const done = live == null && !waiting && !!result && !!view;
  // the offer to send us the photo: only when the scan found nothing to show
  const offer = done && !vegan && !!preview && !!result!.photo && result!.index.products.length > 0 && !view!.hits.length && !result!.photo.matches.length;
  /** the photo is with us: nothing is left to do about this product */
  const sent = offer && sentPhotos.has(preview!);
  // one button only: after an unclear photo it asks for the barcode, unless one was tried already
  const retry = done && !sent && !vegan && !view!.sure && !result!.tried && !result!.unknownCode && !result!.photo?.pack.barcode && !result!.pack.barcode;
  const line = looking ? "Vergleiche ähnliche Artikel" : step;
  const said = live ?? (waiting ? line : !view ? "" : vegan ? VEGAN : view.sure && view.hits.length ? `Gefunden: ${titleOf(view.hits[0].article, view.hits[0].product.l)}` : view.hits.length ? "Nicht sicher, bitte vergleichen" : view.other ? view.other.article : "Keine Bewertung gefunden");
  const photo = (
    <div
        key="photo"
        ref={photoRef}
        className={`scroll-mt-3 ${done ? (offer ? "" : "sticky bottom-[max(12px,env(safe-area-inset-bottom))] z-20 lg:static") : live == null && !preview && !waiting && !result && !error ? "relative z-10 -mt-[55px] lg:mt-0" : error && !result ? "mt-4 lg:mt-0" : ""} ${!beside ? "" : offer ? `lg:col-start-2 ${retry ? "lg:row-start-1" : "lg:row-start-2"}` : done ? "lg:col-span-2 lg:row-start-2 lg:mt-5 lg:max-w-[360px]" : "lg:col-start-2 lg:row-span-2 lg:row-start-1"}`}
      >
        {live != null ? (
          <LiveCamera
            line={live}
            onCode={handleCode}
            onShot={(picture) => void handlePicture(picture)}
            onPick={() => libraryRef.current?.click()}
            onClose={closeLive}
            onFail={() => {
              setNoLive(true);
              closeLive();
              setError(`Die Kamera ist hier nicht verfügbar oder nicht erlaubt. Tippe nochmals ${process.env.NEXT_PUBLIC_APP ? "und wähle ein Bild" : "für ein normales Foto"}.`);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={pick}
            aria-disabled={waiting}
            className={`relative flex w-full items-center justify-center overflow-hidden text-center ${preview && !done || waiting ? "aspect-[4/3] rounded-3xl bg-line" : `h-[78px] rounded-full bg-ink px-6 text-paper active:translate-y-px ${done && !offer ? "shadow-[0_0_0_6px_#fff]" : ""}`}`}
          >
            {done ? (
              <span className="flex items-center gap-3 text-[21px] font-bold">
                <Camera />
                {retry ? "Strichcode probieren" : "Nächstes Produkt"}
              </span>
            ) : preview || waiting ? (
              <>
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className={`h-full w-full object-cover transition-opacity duration-500 ${waiting ? "opacity-60" : ""}`} />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-ink/85 px-4 py-3 text-[15px] text-paper">
                  {waiting ? (
                    <>
                      <span key={line} className="scan-step block">{line}</span>
                      <span aria-hidden className="scan-line absolute inset-x-0 top-0 h-[3px] bg-paper/70" />
                    </>
                  ) : (
                    "Nächstes Produkt"
                  )}
                </span>
              </>
            ) : (
              <span className="flex items-center gap-3.5 text-[23px] font-bold">
                <Camera />
                Packung scannen
              </span>
            )}
          </button>
        )}
      </div>
  );
  const shops = (
    <div key="shops" className={beside ? `lg:col-start-1 ${offer ? "lg:row-start-5 lg:mt-4" : done ? "lg:row-start-3 lg:mt-4" : "lg:row-start-1"}` : ""}>
        <ShopButtons />
      </div>
  );
  const message = error && (
    <div key="message" className={`${right} ${beside ? "lg:row-start-3 lg:mt-4" : ""}`}>
      <Notice error>{error}</Notice>
    </div>
  );
  const answer = live == null && result && view && (
        <div key="answer" ref={resultRef} data-empty={offer || undefined} className={`${offer ? "" : "answer "}lg:scroll-mt-3 transition-opacity ${!beside ? "" : offer ? "lg:col-start-1 lg:row-span-4 lg:row-start-1" : done ? "lg:col-span-2 lg:row-start-1" : "lg:col-start-2 lg:row-start-4 lg:mt-4"} ${looking ? "opacity-50" : ""}`}>
          {vegan ? (
            <VeganCard pack={result.pack} from={vegan} />
          ) : (
          <FoundPanel
            products={view}
            sureByCode={sureByCode}
            shop={shop}
            found={result}
            onFront={() => open(true)}
            onPick={(hit) => {
              history.pushState(null, "");
              setPicked({ of: result, hit });
              requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
            }}
            onBack={picked?.of === result ? () => history.back() : undefined}
          />
          )}
        </div>
      );
  // below the barcode button where that is the next step, else above the button for the next product
  const send = offer && (
    <div key="send" className={beside ? `lg:col-start-2 ${retry ? "lg:row-start-2 lg:mt-4" : "lg:row-start-1 lg:mb-4"}` : ""}>
      <SendPhoto key={preview} photo={preview!} shop={shop} pack={result!.pack} onSent={() => setSentCount((n) => n + 1)} />
    </div>
  );
  const hint = live == null && !waiting && !result && !error && (
        <p key="hint" className={`-mt-1 px-1 text-center text-[15px] font-medium leading-snug text-ink ${right} ${beside ? "lg:row-start-3 lg:mt-2" : ""}`}>
          Am besten den Strichcode, sonst die Vorderseite
        </p>
      );
  return (
    <div data-scan={live != null || result || waiting ? "" : undefined} data-result={done ? "" : undefined} className={`flex flex-col gap-4 ${beside ? "lg:contents" : ""}`}>
      {done ? [answer, ...(retry ? [photo, send] : [send, photo]), message, shops] : [photo, hint, message, shops, answer]}

      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      {[fileRef, libraryRef].map((ref, i) => (
        <input
          key={i}
          ref={ref}
          type="file"
          accept="image/*"
          capture={i === 0 ? "environment" : undefined}
          aria-label={i === 0 ? "Foto aufnehmen" : "Bild wählen"}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />
      ))}
    </div>
  );
}

/** No score: nothing to rate. The name stays in view, so that a mix-up of barcodes can be noticed. */
function VeganCard({ pack, from }: { pack: PackText; from: "code" | "pack" }) {
  const name = packTitle(pack);
  return (
    <div className="flex flex-col gap-3">
      <div className={`${FIELD_BOX} min-h-[min(58svh,460px)] !pb-0`} style={{ background: VEGAN_FIELD }}>
        <h2 className="text-[clamp(72px,24vw,104px)] font-extrabold leading-none tracking-[-0.04em]">
          Vegan<span className="sr-only">.</span>
        </h2>
        <p className="mt-2 text-[24px] font-medium leading-snug">Hier ist kein Tier beteiligt.</p>
        <div className="relative mt-auto h-[170px]" aria-hidden>
          <BigAnimal animal="pig" className="absolute -bottom-6 -left-14 w-[min(74%,280px)]" />
          <BigAnimal animal="hen" className="absolute -bottom-4 -right-6 w-[min(44%,165px)]" />
        </div>
      </div>
      {name && <p className="px-1 text-center text-[19px] font-semibold leading-snug">{name}</p>}
      <p className="px-1 text-center text-[13px] leading-snug text-muted">{from === "pack" ? "So steht es auf der Packung" : plantBrand(pack.brand) ? "Die Marke macht nach eigener Angabe nur Pflanzliches" : "Vegan-Zeichen und Name laut Open Food Facts"}</p>
    </div>
  );
}

function Notice({ children, error }: { children: React.ReactNode; error?: boolean }) {
  return (
    <div role={error ? "alert" : undefined} className={`rounded-2xl border border-line bg-white p-4 text-[15px] ${error ? "text-[#8c2722]" : "text-muted"}`}>
      {children}
    </div>
  );
}

function Again({ onPick, children }: { onPick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onPick} className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-ink py-3.5 text-[16px] font-medium text-paper active:translate-y-px">
      <CameraIcon size={24} />
      {children}
    </button>
  );
}

/** Photos sent in this visit and their numbers: coming back to the result does not offer them again */
const sentPhotos = new Map<string, string>();

/** One button and why to press it; after the tap a thank you, and only once the photo is really stored. */
function SendPhoto({ photo, shop, pack, onSent }: { photo: string; shop: StoreId | null; pack: PackText; onSent: () => void }) {
  const [state, setState] = useState<"ask" | "sending" | "sent" | "failed">(sentPhotos.has(photo) ? "sent" : "ask");
  const why = useId();
  const number = sentPhotos.get(photo);
  async function send() {
    if (state === "sending") return;
    setState("sending");
    try {
      // small: enough to read the pack again
      let image = (await resizeImage(photo, 1200, 0.7)).url;
      if (image.length > (PHOTO_BYTES * 4) / 3) image = (await resizeImage(photo, 800, 0.6)).url;
      const res = await fetch(`${SERVER}/api/miss/photo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, shop: shop ?? "", code: pack.barcode ?? "", brand: pack.brand ?? "", name: pack.name || pack.nameDe || "" }),
        signal: AbortSignal.timeout?.(20000),
      });
      if (!res.ok) throw new Error(String(res.status));
      sentPhotos.set(photo, ((await res.json()) as { number: string }).number);
      setState("sent");
      onSent();
    } catch {
      setState("failed");
    }
  }
  if (state === "sent")
    return (
      <p role="status" className="px-1 text-[15px] leading-snug">
        Danke, das Foto ist angekommen. Willst du es löschen lassen,{" "}
        <a href={`mailto:kontakt@tierwohlcheck.ch?subject=${encodeURIComponent(`Foto löschen ${number}`)}`} className={A}>
          schreib uns
        </a>{" "}
        diese Nummer: <span className="font-semibold">{number}</span>
      </p>
    );
  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => void send()}
        aria-disabled={state === "sending"}
        aria-describedby={why}
        className="relative flex h-[68px] w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-[#ffd038] px-5 text-[19px] font-bold text-ink hover:bg-[#f7c41c] focus-visible:rounded-full active:translate-y-px active:bg-[#ecb70a] aria-disabled:bg-[#ffe38a]"
      >
        {state === "sending" && <span aria-hidden className="scan-line absolute inset-x-0 top-0 h-[4px] bg-ink/60" />}
        <SendIcon />
        {state === "sending" ? "Wird geschickt" : state === "failed" ? "Nochmals schicken" : "Foto an uns schicken"}
      </button>
      <p id={why} role={state === "failed" ? "alert" : undefined} className="px-1 text-center text-[13.5px] leading-snug text-muted">
        {state === "failed" ? (
          "Das Schicken ging nicht."
        ) : (
          <>
            Damit wir das Produkt ergänzen können.
            <span className="block">Wird nach {PHOTO_DAYS} Tagen gelöscht.</span>
          </>
        )}
      </p>
    </div>
  );
}

function FoundPanel({ products, sureByCode, shop: chosen, found: { index, photo, openFood, unknownCode }, onFront, onPick, onBack }: { products: Verdict; sureByCode: boolean; shop: StoreId | null; found: Found; onFront: () => void; onPick: (hit: ProductHit) => void; /** picked from a question: back to it */ onBack?: () => void }) {
  const { sure, hits, other, shop, sign } = products;
  if (unknownCode && !sure && !hits.length)
    return (
      <div className="flex flex-col gap-3">
        <UnknownField title="Diesen Strichcode kennen wir noch nicht." />
        <Again onPick={onFront}>Vorderseite fotografieren</Again>
      </div>
    );
  const elsewhere = shop && chosen && shop !== chosen && (
    <p className="px-1 text-[15px] leading-snug">
      Das sieht nach {getStore(shop)?.name} aus, nicht nach {getStore(chosen)?.name}.
    </p>
  );
  if (!hits.length && !other)
    return (
      <div className="flex flex-col gap-3">
        {elsewhere}
        {photo && <ResultPanel result={photo} />}
      </div>
    );
  if (sure && hits.length) {
    const [first, ...rest] = hits;
    const p = first.product, better = betterOption(index.products, p, first.article) ?? betterElsewhere(index.products, p, first.article), at = standing(index.products, p, first.article);
    const offer = better && { ...offerOf(better, first.article), shop: better.product.s === p.s ? undefined : getStore(better.product.s)!.name };
    const fish = fishWithBoth(index.products, p, first.article);
    // what is no longer sold is not among those compared: it cannot be the best of them
    const shown = shownStanding(at, offer), sureValue = p.k !== "floor" && p.k !== "estimate" && !p.gone;
    // with a pair the two values say it all: the line with all values and the reasons stay on the product's card, linked below
    const pair = !!offer && offer.p != null && p.p != null && !p.gone;
    return (
      <div className="flex flex-col gap-3">
        {elsewhere}
        <ResultField
          animal={animalOf(p)}
          kicker={pair ? "Dieses Produkt" : undefined}
          title={titleOf(first.article, p.l)}
          value={isFish(p) || p.k === "plant" ? undefined : <ScoreBox grade={p.g} points={p.k === "none" ? null : p.p} floor={p.k === "floor"} estimate={p.k === "estimate"} huge />}
        >
          <Facts hit={first} chosen={chosen} />
        </ResultField>
        <div className="empty:hidden [&>*:first-child]:border-t-0">
          {offer && (pair ? <Suggest offer={offer} big head={`Alternative bei ${offer.shop ?? getStore(p.s)!.name}`} plain /> : <Suggest offer={offer} />)}
          {!p.fo && fish && <BothRules store={p.s} other={fish.other} offers={[{ ...offerOf({ product: fish.product, name: fish.product.l }), p: null, of: undefined, img: fish.product.i, shop: fish.product.s === p.s ? undefined : getStore(fish.product.s)!.name }]} />}
          {p.fo && (
            <BothRules
              store={p.s}
              offers={p.fo.flatMap(([id, name]) => {
                const to = index.products.find((x) => x.id === id);
                return to ? [{ ...offerOf({ product: to, name }), p: null, of: undefined, img: to.i, shop: to.s === p.s ? undefined : getStore(to.s)!.name }] : [];
              })}
            />
          )}
          {shown && !pair && <Position at={shown} store={p.s} value={welfareScore(p.p!)} sure={sureValue} animal={ratedAnimal(p.c, p.sp, p.k)} />}
          {at ? <AllOf store={p.s} view={at.view} name={at.name} /> : p.f && !p.gone && <AllOf store={p.s} view={pageOf(p, first.article)} name={getView(pageOf(p, first.article))!.name} />}
          {!p.gone && (
            <Link href={linkTo(p, first.article)} className="flex items-center gap-3 border-t border-line px-4 py-3 text-[16px] font-medium active:translate-y-px">
              <span className="flex-1 underline decoration-line underline-offset-4">{p.p != null && p.k !== "none" ? "Warum dieser Wert?" : "Mehr zu diesem Produkt"}</span>
              <Arrow />
            </Link>
          )}
        </div>
        {first.product.x && gear[first.product.x as keyof typeof gear] && (
          <p className="px-1 text-[15px] leading-snug">
            {gear[first.product.x as keyof typeof gear].text}{" "}
            <a href={gear[first.product.x as keyof typeof gear].url} target="_blank" rel="noreferrer" className={`text-[13px] text-muted ${A}`}>
              Quelle: fishcount
            </a>
          </p>
        )}
        {onBack && (
          <button type="button" onClick={onBack} className="self-start px-1 py-1 text-[15px] text-muted underline decoration-line underline-offset-2">
            Doch ein anderes Produkt?
          </button>
        )}
        {openFood && (
          <p className="px-1 text-[13px] leading-snug text-muted">
            Name laut{" "}
            <a href="https://ch.openfoodfacts.org/" target="_blank" rel="noreferrer" className={A}>
              Open Food Facts
            </a>
          </p>
        )}
        {rest.length > 0 && (
          <details>
            <summary className="cursor-pointer px-1 py-1 text-[15px] text-muted underline decoration-line underline-offset-2">
              {sureByCode ? "Weitere Einträge zu diesem Strichcode" : "Doch ein anderes Produkt?"}
            </summary>
            <div className="mt-2 flex flex-col gap-3">
              {rest.map((h) => (
                <ProductCard key={h.product.id} hit={h} chosen={chosen} />
              ))}
            </div>
          </details>
        )}
      </div>
    );
  }
  const labelAnimal: AnimalKey = (photo?.matches[0] && categoryOf(photo.matches[0].entry.productType)?.animal) || "cow";
  const carries = (h: ProductHit) => !!sign && hitSigns(h.product, h.article).includes(sign);
  const logo = sign && labelLogoFor({ label: sign });
  const same = hits.length > 1 && hits.every((h) => h.product.p === hits[0].product.p && h.product.f === hits[0].product.f && h.product.k === hits[0].product.k) && (hits[0].product.p ?? hits[0].product.f) != null;
  return (
    <div className="flex flex-col gap-3">
      {elsewhere}
      {other &&
        (hits.length || photo?.matches.length ? (
          // something to offer: a candidate, or the label read on the pack
          <ResultField animal={hits.length ? animalOf(hits[0].product) : labelAnimal} title={other.article}>
            <p className={`text-[15px] font-medium ${onField(hits.length ? animalOf(hits[0].product) : labelAnimal)}`}>{getStore(other.store)?.name}, keine Bewertung erfasst</p>
          </ResultField>
        ) : (
          <UnknownField title={other.article} fish={FISH_NAME.test(other.article)}>
            <p className="text-[15px] font-medium text-ink">{getStore(other.store)?.name}, keine Bewertung erfasst</p>
          </UnknownField>
        ))}
      {hits.length > 0 && (
        <>
          {other ? (
            <h2 className="px-1 text-[19px] font-bold leading-snug">Oder eines davon?</h2>
          ) : sign ? (
            <ResultField animal={animalOf(hits[0].product)} title={<span className="text-[30px] leading-[1.05]">Steht {logo ? "dieses Zeichen" : `«${sign}»`} auf der Packung?</span>}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {logo && <img src={logo.src} alt={logo.alt} className="h-14 w-24 rounded-xl bg-white object-contain p-1.5" />}
            </ResultField>
          ) : (
            <ResultField animal={animalOf(hits[0].product)} title={`Nicht sicher. ${hits.length > 1 ? "Ist es eines davon?" : "Ist es das?"}`}>
              {same && <p className={`text-[15px] font-medium ${onField(animalOf(hits[0].product))}`}>Die Bewertung ist bei allen gleich.</p>}
            </ResultField>
          )}
          {(sign ? [...hits].sort((a, b) => Number(carries(b)) - Number(carries(a))) : hits).map((h) => (
            <div key={h.product.id}>
              {sign && <p className="mb-1 px-1 text-[15px] font-medium">{carries(h) ? "Ja" : "Nein"}</p>}
              <ProductCard hit={h} chosen={chosen} onPick={onPick} />
            </div>
          ))}
          {sign && hits.every(carries) && <p className="px-1 text-[15px] text-muted">Nein: Dann haben wir dieses Produkt nicht erfasst.</p>}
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

/** Fish of which neither farm rules nor the way of catching are known */
const FISH_NAME = /fisch|lachs|forelle|thon|thun|crevett|garnele|muschel|dorsch|kabeljau|pangasius|egli|zander|felchen|dorade|barsch|hering|sardine|makrele|saibling/i;
const NO_FACTS = "Zucht oder Fang: keine Angaben";
const MINIMUM = "Mindestwert, kann höher sein";
const firstWord = (s: string) => s.toLowerCase().split(/[\s-]/)[0];

const animalOf = (p: ScanProduct): AnimalKey => (isFish(p) ? "fish" : p.k === "plant" ? "cow" : ratedAnimal(p.c, p.sp, p.k));

/** Under the name on the field: what the number alone would hide (the same words as on the cards) */
function Facts({ hit, chosen }: { hit: ProductHit; chosen: StoreId | null }) {
  const p = hit.product, floor = p.k === "floor";
  const value = p.k === "none" ? null : p.p ?? null;
  const word = p.k === "estimate" ? OUR_CALL : p.k === "plant" ? "Ohne tierische Zutaten" : p.w ? (p.w === "-" ? "Wildfang, kein Tierwohl-Wert" : `Wildfang: ${p.w}`) : p.f ? null : isFish(p) ? NO_FACTS : value == null ? "Kein Tierwohl-Wert" : floor ? MINIMUM : null;
  const shop = p.s !== chosen && getStore(p.s)?.name;
  const entry = firstWord(titleOf(hit.article, p.l)) !== firstWord(p.l) ? p.l : null;
  const logo = labelLogoFor({ label: p.l });
  if (!word && !shop && !entry && !logo && !p.f && !p.gone) return null;
  const line = `text-[15px] font-medium leading-snug ${onField(animalOf(p))}`;
  return (
    <>
      {entry && <p className={line}>{entry}</p>}
      {(word || shop) && <p className={line}>{[word, shop].filter(Boolean).join(", ")}</p>}
      {p.f && <span className="rounded-xl bg-white px-3 py-1.5"><FishSigns code={p.f} /></span>}
      {logo && (
        <span className="rounded-xl bg-white p-1.5">
          <LabelLogo item={{ label: p.l }} size={38} />
        </span>
      )}
      {p.gone && (
        <details className="max-w-full rounded-xl bg-white px-3 py-2 text-[14px] text-ink">
          <summary className="cursor-pointer underline decoration-line underline-offset-2">Zurzeit nicht online gefunden</summary>
          <p className="mt-1 leading-snug">
            {value != null && p.r && `Bewertet als ${p.r}. `}
            {p.t}
            {p.u && (
              <>
                {" "}
                <a href={p.u} target="_blank" rel="noreferrer" className={A}>
                  Quelle
                </a>
              </>
            )}
          </p>
        </details>
      )}
    </>
  );
}

/** A product of the rankings: leads to its place there, where reasons and sources stand. Says only what helps in front of the shelf. */
function ProductCard({ hit, chosen, onPick }: { /** in a question: this is it */ onPick?: (hit: ProductHit) => void; hit: ProductHit; /** the shop named above the card already */ chosen?: StoreId | null }) {
  const p = hit.product.k === "none" ? { ...hit.product, p: undefined, f: undefined, g: undefined } : hit.product;
  const floor = p.k === "floor", estimate = p.k === "estimate";
  const value = p.p ?? null;
  const word = estimate ? OUR_CALL : p.k === "plant" ? "Ohne tierische Zutaten" : p.w ? (p.w === "-" ? "Wildfang, kein Tierwohl-Wert" : `Wildfang: ${p.w}`) : p.f ? null : isFish(p) ? NO_FACTS : value == null ? "Kein Tierwohl-Wert" : floor ? MINIMUM : null;
  const shop = p.s !== chosen && getStore(p.s)?.name;
  const Body = p.gone && !onPick ? "div" : "span"; // the folded part of a `gone` card is no inline content
  const body = (
    <>
      {isFish(p) ? (
        <span className="flex w-14 shrink-0 justify-center">
          <AnimalGlyph animal="fish" size={42} />
        </span>
      ) : (
        <ScoreBox grade={p.g} points={p.p} floor={floor} estimate={estimate} />
      )}
      <Body className="min-w-0 flex-1">
        <span className="block text-[16.5px] font-medium leading-snug">{titleOf(hit.article, p.l)}</span>
        {/* the entry it counts to, where the article's name does not show the brand */}
        {firstWord(titleOf(hit.article, p.l)) !== firstWord(p.l) && <span className="block text-[14px] leading-snug text-muted">{p.l}</span>}
        {p.f && <FishSigns code={p.f} className="mt-0.5" />}
        {(word || shop) && (
          <span className="mt-0.5 block text-[14px] text-muted">
            {word}
            {word && shop && ", "}
            {shop}
          </span>
        )}
        {p.gone && onPick && <span className="mt-0.5 block text-[14px] text-muted">Zurzeit nicht online gefunden</span>}
        {p.gone && !onPick && (
          <details className="mt-1 text-[14px] text-muted">
            <summary className="cursor-pointer underline decoration-line underline-offset-2">Zurzeit nicht online gefunden</summary>
            <p className="mt-1 leading-snug">
              {value != null && p.r && `Bewertet als ${p.r}. `}
              {p.t}
              {p.u && (
                <>
                  {" "}
                  <a href={p.u} target="_blank" rel="noreferrer" className={A}>
                    Quelle
                  </a>
                </>
              )}
            </p>
          </details>
        )}
      </Body>
      <LabelLogo item={{ label: p.l }} size={28} />
      {onPick ? (
        <Arrow />
      ) : !p.gone && (
        <>
          <span className="sr-only">, Begründung und Quellen</span>
          <Arrow />
        </>
      )}
    </>
  );
  const box = "flex items-center gap-3 rounded-2xl border border-line bg-white p-3 pr-4";
  if (onPick) return <button type="button" onClick={() => onPick(hit)} className={`${box} w-full text-left active:translate-y-px`}>{body}</button>;
  return p.gone ? <div className={box}>{body}</div> : <Link href={linkTo(p, hit.article)} className={box}>{body}</Link>;
}

function ResultPanel({ result }: { result: IdentifyResult }) {
  if (result.matches.length === 0) {
    return (
      <div className="flex flex-col gap-3 lg:contents">
        <UnknownField title="Keine Bewertung gefunden" fish={FISH_NAME.test(result.pack.nameDe ?? result.pack.name ?? "")} />
        <p className="px-1 text-center text-[16px] leading-snug text-muted">
          {result.pack.nameDe ? `Gelesen: ${result.pack.nameDe}` : "Auf dem Foto ist kein Produkt zu lesen."}
        </p>
      </div>
    );
  }

  const [primary, ...others] = result.matches;
  return (
    <div className="flex flex-col gap-3 lg:contents">
      <ResultField animal={categoryOf(primary.entry.productType)?.animal ?? "cow"} title="Label auf der Packung" />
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
    <details className={`group rounded-2xl border bg-white ${big ? "border-ink/30" : "border-line"}`} open={big}>
      <summary className="flex cursor-pointer items-center gap-3 p-3">
        <ScoreBox grade={grade} points={points} floor={floor} big={big} />
        <span className="min-w-0 flex-1">
          <span className={`block font-medium leading-snug ${big ? "text-[19px]" : "text-[16.5px]"}`}>{match.entry.label}</span>
          <span className="mt-0.5 block text-[13.5px] text-muted">{[floor ? "Mindestwert" : typeof points === "number" ? null : match.tier.label, cat?.name].filter(Boolean).join(", ")}</span>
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

function resizeImage(dataUrl: string, maxDim: number, quality = 0.85): Promise<{ url: string; pixels: ImageData }> {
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
      resolve({ url: canvas.toDataURL("image/jpeg", quality), pixels: ctx.getImageData(0, 0, w, h) });
    };
    img.onerror = () => reject(new Told("Dieses Bild lässt sich nicht öffnen."));
    img.src = dataUrl;
  });
}
