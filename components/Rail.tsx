import { AnimalGlyph } from "./Animals";
import { GRADE_COLOR, GRADE_THRESHOLDS, POINTS_MAX, welfareScore, type AnimalKey } from "../lib/base";

/**
 * The welfare rail, worse on the left, better on the right (welfare score 0 to 100).
 * The category's animal stands at the item's position. A dashed trail to the right
 * marks a floor value: the real standard may be better; the label itself is not rated.
 * Band boundaries follow the point ranges observed in the STS-Label-Kompass data;
 * STS does not publish them, so they are drawn as orientation only.
 */
export function Rail({
  animal,
  frac,
  floor = false,
  estimate = false,
  kind = "sts",
  size = 34,
}: {
  animal: AnimalKey;
  /** 0 = worst, 1 = best */
  frac: number;
  floor?: boolean;
  estimate?: boolean;
  kind?: "sts" | "ali";
  size?: number;
}) {
  const f = Math.min(1, Math.max(0, frac));
  return (
    <div className="relative" style={{ height: size }} aria-hidden>
      <Bands kind={kind} />
      {floor && (
        <div
          className="absolute right-0 border-t-2 border-dashed border-ink/30"
          style={{ left: `calc((100% - ${size}px) * ${f} + ${size - 4}px)`, bottom: Math.round(size * 0.26) }}
        />
      )}
      <div className="absolute bottom-[3px]" style={{ left: `calc((100% - ${size}px) * ${f})`, opacity: floor || estimate ? 0.55 : 1 }}>
        <AnimalGlyph animal={animal} size={size} />
      </div>
    </div>
  );
}

function Bands({ kind }: { kind: "sts" | "ali" }) {
  if (kind === "ali") {
    return <div className="absolute bottom-0 h-[3px] w-full rounded-full bg-ink/20" />;
  }
  let prev = 0;
  const bands = GRADE_THRESHOLDS.map((t) => {
    const w = (t.maxPoints - prev) / POINTS_MAX;
    prev = t.maxPoints;
    return { grade: t.grade, w };
  });
  return (
    <div className="absolute bottom-0 flex h-[3px] w-full flex-row-reverse gap-[2px]">
      {bands.map((b) => (
        <span key={b.grade} style={{ flexGrow: b.w, background: GRADE_COLOR[b.grade] }} className="first:rounded-r-full last:rounded-l-full" />
      ))}
    </div>
  );
}

/** Legend: the same rail with words at both ends and a tick where the Swiss legal minimum lies. */
export function Scale({ animal, law }: { animal: AnimalKey; law?: number }) {
  const lawScore = law != null ? welfareScore(law) : null;
  return (
    <div className="text-[12.5px] leading-tight text-muted">
      <div className="relative h-[34px]">
        <Bands kind="sts" />
        <div className="absolute bottom-[3px] right-0" aria-hidden>
          <AnimalGlyph animal={animal} size={28} />
        </div>
        {lawScore != null && (
          <>
            <span className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-ink" style={{ left: `${lawScore}%` }}>
              CH-Gesetz, {lawScore}
            </span>
            <span className="absolute bottom-[-4px] h-[18px] w-[2px] bg-ink" style={{ left: `${lawScore}%` }} aria-hidden />
          </>
        )}
      </div>
      <div className="mt-2 flex justify-between">
        <span>0, schlechtester Wert</span>
        <span>100, STS-Bestwertung</span>
      </div>
    </div>
  );
}
