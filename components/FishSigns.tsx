import { FISH_QUESTIONS, SIGN_WORD, type Answer } from "../lib/base";

const MARK = {
  "+": { d: "m2.5 6.5 2.6 2.7 4.6-6", color: "#2f6b34" },
  "-": { d: "m3 3 6 6m0-6-6 6", color: undefined },
  "?": { d: null, color: undefined },
};

export function Mark({ sign, size = 12 }: { sign: Answer; size?: number }) {
  const { d, color } = MARK[sign];
  if (!d) return <span aria-hidden className="inline-block text-center font-semibold" style={{ width: size }}>?</span>;
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden className="inline-block align-[-1px]" style={{ color }}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Farmed fish: «✓ Betäubung Pflicht ✕ Höchstdichte im Label»: stunning by law or label, density by the label only, because laws set a limit too. A sign never stands without its word, and no sum is made of them. */
export function FishSigns({ code, className = "" }: { code: string; className?: string }) {
  return (
    <span className={`flex flex-wrap gap-x-3.5 text-[13.5px] font-normal leading-snug ${className}`}>
      {FISH_QUESTIONS.map((q, i) => {
        const sign = code[i] as Answer;
        return (
          <span key={q.short} className={`whitespace-nowrap ${sign === "?" ? "text-ink/60" : "text-ink/75"}`}>
            <span aria-hidden>
              <Mark sign={sign} /> {q.short}
            </span>
            <span className="sr-only">
              {i > 0 && ", "}
              {q.long}: {SIGN_WORD[sign]}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** What the signs mean, folded at the end of a list. */
export const FishLegend = () => (
  <p className="mt-2 text-[14px] leading-snug text-muted">
    Zuchtfisch: <Mark sign="+" /> vorgeschrieben, <Mark sign="-" /> nicht vorgeschrieben, <Mark sign="?" /> wissen wir nicht. Bei der Betäubung
    zählen Gesetz und Label. Bei der Höchstdichte zählt nur das Label,
    gesetzliche Grenzen stehen beim Eintrag, soweit wir sie gelesen haben. Wo beides vorgeschrieben ist, steht der Eintrag zuerst, alle anderen haben
    keine Reihenfolge. Einen Tierwohl-Wert ergeben die Zeichen nicht.
  </p>
);
