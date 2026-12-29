import { GRADE_TEXT, bandOf, welfareScore, type Grade } from "../lib/base";

/**
 * The circle with the welfare score, 0 to 100, more is better. Three looks: filled in the colour of its band, a number
 * of the STS (of today or an earlier one, «≥» for a minimum); hollow with «≈», our assignment; «?», not known.
 * Farmed fish has signs instead (FishSigns). Dark shades keep white text at WCAG AA contrast.
 */
export function ScoreBox({
  grade,
  points,
  floor = false,
  estimate = false,
  big = false,
  huge = false,
  opens = false,
  bare = false,
}: {
  grade?: Grade | null;
  points?: number | null;
  floor?: boolean;
  estimate?: boolean;
  /** with its scale: on the card of a scan */ big?: boolean;
  /** on the field at the top of a result */ huge?: boolean;
  /** in the head of a card (`group/card`): small, big when it is opened */ opens?: boolean;
  /** big without its scale: next to a second value */ bare?: boolean;
}) {
  const size = huge ? "h-[132px] w-[132px]" : big ? "h-[76px] w-[76px]" : opens ? "h-[50px] w-[50px] group-open/card:h-[72px] group-open/card:w-[72px]" : "h-[50px] w-[50px]";
  if (points == null) {
    return <span className={`${size} flex shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ink/30 bg-white ${huge ? "text-[56px]" : "text-[22px]"} text-ink/60`}>?</span>;
  }
  const color = GRADE_TEXT[grade ?? bandOf(points)];
  return (
    <span
      className={`${size} flex shrink-0 flex-col items-center justify-center rounded-full leading-none ${estimate ? `${huge ? "border-[3px]" : "border-2"} border-dashed bg-white` : "text-white"}`}
      style={estimate ? { color, borderColor: color } : { background: color }}
    >
      <span className={`${huge ? "text-[58px]" : big ? "text-[31px]" : opens ? "text-[22px] group-open/card:text-[30px]" : "text-[22px]"} flex items-center font-extrabold tabular-nums tracking-[-0.03em]`}>
        {(floor || estimate) && <span className="mr-[0.14em] text-[0.8em]">{floor ? "≥" : "≈"}</span>}
        {welfareScore(points)}
      </span>
      {(big || huge) && !bare ? <span className={`mt-0.5 ${huge ? "text-[14px] font-medium" : "text-[11px]"}`}>von 100</span> : opens ? <span className="mt-0.5 hidden text-[11px] group-open/card:block">von 100</span> : <span className="sr-only"> von 100</span>}
    </span>
  );
}
