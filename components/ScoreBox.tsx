import { GRADE_TEXT, welfareScore, type Grade } from "../lib/shop";

/**
 * The coloured score square used in rankings and the scanner: welfare score 0 to 100 (more is better),
 * «≥» for a floor value, ALI score out of 10 for farmed fish, «?» without rating.
 * Dark grade shades keep white text at WCAG AA contrast.
 */
export function ScoreBox({
  grade,
  points,
  aliScore,
  floor = false,
  big = false,
}: {
  grade?: Grade | null;
  points?: number | null;
  aliScore?: number | null;
  floor?: boolean;
  big?: boolean;
}) {
  const size = big ? "h-[68px] w-[68px]" : "h-14 w-14";
  if (points == null && aliScore == null) {
    return (
      <span className={`${size} flex shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-ink/20 text-[20px] text-ink/35`}>
        ?
      </span>
    );
  }
  const bg = grade ? GRADE_TEXT[grade] : null;
  const value = points != null ? `${welfareScore(points)}` : `${aliScore}`;
  return (
    <span
      className={`${size} flex shrink-0 flex-col items-center justify-center rounded-xl leading-none ${
        bg ? "text-white" : "border-2 border-ink/25 text-ink"
      } ${floor && bg ? "outline-dashed outline-2 outline-offset-2" : ""}`}
      style={bg ? { background: bg, outlineColor: bg } : undefined}
    >
      <span className={`${big ? "text-[25px]" : "text-[21px]"} font-semibold tabular-nums tracking-[-0.02em]`}>
        {floor ? "≥" : ""}
        {value}
      </span>
      <span className="mt-0.5 text-[11px]">{points != null ? "von 100" : "von 10"}</span>
    </span>
  );
}
