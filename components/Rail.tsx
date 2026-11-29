import { AnimalGlyph } from "./Animals";
import { GRADE_COLOR, catalog, type AnimalKey } from "../lib/shop";

/**
 * The welfare rail: 0 points (STS best score) on the left, pointsMax on the right.
 * The category's animal stands at the item's position. A dashed trail to the left
 * marks a floor value: the real standard may be better; the current Label-Kompass does not rate it.
 * Band boundaries follow the point ranges observed in the STS-Label-Kompass data;
 * STS does not publish them, so they are drawn as orientation only.
 */
export function Rail({
  animal,
  frac,
  floor = false,
  kind = "sts",
}: {
  animal: AnimalKey;
  /** 0 = best, 1 = worst */
  frac: number;
  floor?: boolean;
  kind?: "sts" | "ali";
}) {
  const size = 34;
  const f = Math.min(1, Math.max(0, frac));
  return (
    <div className="relative h-[34px]" aria-hidden>
      <Bands kind={kind} />
      {floor && (
        <div
          className="absolute bottom-[9px] left-0 border-t-2 border-dashed border-ink/30"
          style={{ width: `calc((100% - ${size}px) * ${f} + 4px)` }}
        />
      )}
      <div className="absolute bottom-[3px]" style={{ left: `calc((100% - ${size}px) * ${f})`, opacity: floor ? 0.55 : 1 }}>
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
  return (
    <div className="absolute bottom-0 flex h-[3px] w-full gap-[2px]">
      {catalog.gradeThresholds.map((t) => {
        const w = (t.maxPoints - prev) / catalog.pointsMax;
        prev = t.maxPoints;
        return <span key={t.grade} style={{ flexGrow: w, background: GRADE_COLOR[t.grade] }} className="first:rounded-l-full last:rounded-r-full" />;
      })}
    </div>
  );
}
