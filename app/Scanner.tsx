"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { IdentifyResult, LookupMatch } from "@/lib/types";
import { CameraIcon, CategoryGlyph } from "../components/Animals";
import { LabelLogo } from "../components/LabelLogo";
import { Rail } from "../components/Rail";
import { ScoreBox } from "../components/ScoreBox";
import { CATEGORIES, GRADE_NAMES, GRADE_TEXT, welfareScore, type Grade } from "../lib/shop";

type Mode = "camera" | "manual";

interface CatalogLabel {
  label: string;
  tier: string;
  sourceId: string;
  points?: number;
  floor?: boolean;
}

interface Catalog {
  productTypes: Record<string, { de: string; en: string; sources: string[] }>;
  labelsByProductType: Record<string, CatalogLabel[]>;
  sources: { id: string; name: string; url: string; region: string }[];
}

const A = "underline decoration-line underline-offset-2 hover:decoration-ink";
const asGrade = (tier: string): Grade | null => (tier in GRADE_NAMES ? (tier as Grade) : null);
const categoryOf = (productType: string) => CATEGORIES.find((c) => c.id === productType);

export default function Scanner() {
  const [mode, setMode] = useState<Mode>("camera");
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // the result sits below a long label list: bring it into view
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => r.json())
      .then(setCatalog)
      .catch(() => setError("Die Label-Liste konnte nicht geladen werden. Seite neu laden."));
  }, []);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const resized = await resizeImage(dataUrl, 1280);
      setPreview(resized);
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: resized }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Das Foto konnte nicht ausgewertet werden.");
      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function manualLookup(productType: string, label: string) {
    setBusy(true);
    setError(null);
    setResult(null);
    setPreview(null);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType, label }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Nachschlagen fehlgeschlagen.");
      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const switchMode = (m: Mode) => {
    setMode(m);
    setResult(null);
    setError(null);
    setPreview(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <ModeTiles mode={mode} setMode={switchMode} />

      {mode === "camera" ? (
        <CameraPanel busy={busy} preview={preview} onPick={() => fileRef.current?.click()} />
      ) : (
        <ManualPanel catalog={catalog} onPick={manualLookup} busy={busy} />
      )}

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

      {busy && <Notice>{mode === "camera" ? "Foto wird ausgewertet …" : "Wird nachgeschlagen …"}</Notice>}
      {error && <Notice error>{error}</Notice>}
      {result && (
        <div ref={resultRef} className="scroll-mt-4">
          <ResultPanel result={result} />
        </div>
      )}
    </div>
  );
}

function ResearchPanel({
  productType,
  label,
  onResult,
}: {
  productType: string;
  label: string;
  onResult: (r: IdentifyResult) => void;
}) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  async function run() {
    setState("loading");
    setErr(null);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType, label }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Recherche fehlgeschlagen");
      onResult(json as IdentifyResult);
      setState("idle");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setState("error");
    }
  }

  if (state === "loading") {
    return (
      <div className="rounded-2xl border border-line bg-white p-4 text-[13px] text-muted">
        Tiefenrecherche läuft… kann bis zu einer Minute dauern.
      </div>
    );
  }
  if (state === "error") {
    return (
      <div className="flex flex-col gap-2">
        <Notice error>{err ?? "Recherche fehlgeschlagen."}</Notice>
        <button onClick={run} className="rounded-2xl border border-line bg-white py-3 text-[14px] text-ink">
          Erneut versuchen
        </button>
      </div>
    );
  }
  return (
    <button
      onClick={run}
      className="rounded-2xl border border-line bg-white py-3 text-[14px] text-ink"
    >
      KI-Tiefenrecherche starten · Ergebnis wird für alle gespeichert
    </button>
  );
}


function ListIcon() {
  return (
    <svg width="32" height="27" viewBox="0 0 28 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="22" height="18" rx="2" fill="#fbfcf8" stroke="var(--ink)" strokeWidth="1.6" />
      <path d="M8 9h12M8 13h12M8 17h7" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ModeTiles({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  const tile = (m: Mode, icon: React.ReactNode, label: string) => (
    <button
      onClick={() => setMode(m)}
      aria-pressed={mode === m}
      className={`flex items-center gap-3 rounded-2xl border bg-white p-3.5 text-left text-[15px] font-medium leading-tight shadow-[0_1px_0_#cdd4c6] active:translate-y-px ${
        mode === m ? "border-ink ring-1 ring-ink" : "border-line text-ink/70"
      }`}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <div className="grid grid-cols-2 gap-3">
      {tile("camera", <CameraIcon size={32} />, "Foto")}
      {tile("manual", <ListIcon />, "Aus Liste wählen")}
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
              Label und Produktname gut sichtbar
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
        Die Erkennung kann sich irren. Im Zweifel «Aus Liste wählen».
      </p>
    </div>
  );
}

function ManualPanel({
  catalog,
  onPick,
  busy,
}: {
  catalog: Catalog | null;
  onPick: (productType: string, label: string) => void;
  busy: boolean;
}) {
  const [productType, setProductType] = useState<string | null>(null);
  const labels = useMemo(() => {
    if (!catalog || !productType) return [];
    const list = catalog.labelsByProductType[productType] ?? [];
    // best first, like the rankings
    return [...list].sort((a, b) => (a.points ?? 99) - (b.points ?? 99) || a.label.localeCompare(b.label, "de"));
  }, [catalog, productType]);

  if (!catalog) return <Notice>Lade …</Notice>;

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="mb-2 text-[15px] font-medium text-muted">Produkt</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {Object.entries(catalog.productTypes).map(([key, names]) => {
            const cat = categoryOf(key);
            return (
              <button
                key={key}
                onClick={() => setProductType(key)}
                aria-pressed={productType === key}
                className={`flex flex-col items-center gap-2 rounded-2xl border bg-white px-1.5 pb-3 pt-4 shadow-[0_1px_0_#cdd4c6] ${
                  productType === key ? "border-ink ring-1 ring-ink" : "border-line"
                }`}
              >
                {cat && <CategoryGlyph animal={cat.animal} product={cat.product} size={46} />}
                <span className="text-[13.5px] font-medium leading-tight">{cat?.name ?? names.de}</span>
              </button>
            );
          })}
        </div>
      </section>

      {productType && (
        <section>
          <h2 className="mb-2 text-[15px] font-medium text-muted">Label oder Marke auf der Packung</h2>
          <ul className="space-y-2">
            {labels.map((l) => (
              <li key={l.label}>
                <button
                  disabled={busy}
                  onClick={() => onPick(productType, l.label)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-2.5 text-left shadow-[0_1px_0_#cdd4c6] disabled:opacity-50"
                >
                  <ScoreBox grade={asGrade(l.tier)} points={l.points} floor={l.floor} />
                  <span className="min-w-0 flex-1 text-[15.5px] font-medium leading-snug">{l.label}</span>
                  <LabelLogo item={l} size={32} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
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

function ResultPanel({ result }: { result: IdentifyResult }) {
  if (result.matches.length === 0) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-[17px] font-medium">Keine Bewertung gefunden</h2>
        <p className="text-[14px] leading-snug text-muted">
          {result.productTypeDe
            ? `Erkannt als ${result.productTypeDe}, aber kein bewertetes Label.`
            : "Kein Fleisch, keine Eier und keine Milch erkannt, oder das Label ist nicht bewertet."}{" "}
          Versuche es mit «Aus Liste wählen» oder in der Laden-Ansicht.
        </p>
        {result.detectedLabels.length > 0 && (
          <p className="text-[13px] text-muted">Erkannt: {result.detectedLabels.join(", ")}</p>
        )}
      </div>
    );
  }

  // KI-Tiefenrecherche temporär deaktiviert. To re-enable, render
  // <ResearchPanel productType={result.productType} label={result.detectedLabels[0]} onResult={...} />
  // in the empty-result branch above (it needs a setter for the result from Scanner).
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

function resizeImage(dataUrl: string, maxDim: number): Promise<string> {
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
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = dataUrl;
  });
}
