import { GRADE_TEXT, bandOf, welfareScore, type Grade } from "../lib/base";

/**
 * The coloured score square used in rankings and the scanner: welfare score 0 to 100 (more is better),
 * «≥» for a floor value, «≈» on white for an estimate, ALI score out of 10 for farmed fish, «?» without rating.
 * Dark grade shades keep white text at WCAG AA contrast.
 */
export function ScoreBox({
  grade,
  points,
  aliScore,
  floor = false,
  estimate = false,
  big = false,
}: {
  grade?: Grade | null;
  points?: number | null;
  aliScore?: number | null;
  floor?: boolean;
  estimate?: boolean;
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
  // an estimate is drawn hollow, in the colour of the band its value falls into
  const tint = estimate && points != null ? GRADE_TEXT[bandOf(points)] : null;
  const value = points != null ? `${welfareScore(points)}` : `${aliScore}`;
  return (
    <span
      className={`${size} flex shrink-0 flex-col items-center justify-center rounded-xl leading-none ${
        bg ? "text-white" : tint ? "border-2 border-dashed bg-white" : "border-2 border-ink/25 text-ink"
      } ${floor && bg ? "outline-dashed outline-2 outline-offset-2" : ""}`}
      style={bg ? { background: bg, outlineColor: bg } : tint ? { color: tint, borderColor: tint } : undefined}
    >
      <span className={`${big ? "text-[25px]" : "text-[21px]"} font-semibold tabular-nums tracking-[-0.02em]`}>
        {floor ? "≥" : estimate ? "≈" : ""}
        {value}
      </span>
      <span className="mt-0.5 text-[11px]">{points != null ? "von 100" : "von 10"}</span>
    </span>
  );
}
