import { GRADE_TEXT, bandOf, welfareScore, type Grade } from "../lib/base";

/**
 * The coloured square with the welfare score, 0 to 100, more is better. Three looks: filled in the colour of its band, a number
 * of the STS (of today or an earlier one, «≥» for a minimum); hollow with «≈», our assignment; «?», not known.
 * Farmed fish has signs instead (FishSigns). Dark shades keep white text at WCAG AA contrast.
 */
export function ScoreBox({
  grade,
  points,
  floor = false,
  estimate = false,
  big = false,
  opens = false,
  bare = false,
}: {
  grade?: Grade | null;
  points?: number | null;
  floor?: boolean;
  estimate?: boolean;
  /** with its scale: on the card of a scan */ big?: boolean;
  /** in the head of a card (`group/card`): small, big when it is opened */ opens?: boolean;
  /** big without its scale: next to a second value */ bare?: boolean;
}) {
  const size = big ? "h-[68px] w-[68px]" : opens ? "h-11 w-[54px] group-open/card:h-[68px] group-open/card:w-[68px]" : "h-11 w-[54px]";
  if (points == null) {
    return <span className={`${size} flex shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-ink/20 text-[20px] text-ink/50`}>?</span>;
  }
  const color = GRADE_TEXT[grade ?? bandOf(points)];
  return (
    <span
      className={`${size} flex shrink-0 flex-col items-center justify-center rounded-xl leading-none ${estimate ? "border-2 border-dashed bg-white" : "text-white"}`}
      style={estimate ? { color, borderColor: color } : { background: color }}
    >
      <span className={`${big ? "text-[25px]" : opens ? "text-[20px] group-open/card:text-[25px]" : "text-[20px]"} flex items-center font-semibold tabular-nums tracking-[-0.02em]`}>
        {(floor || estimate) && <span className="mr-[0.14em] text-[0.8em]">{floor ? "≥" : "≈"}</span>}
        {welfareScore(points)}
      </span>
      {big && !bare ? <span className="mt-0.5 text-[11px]">von 100</span> : opens ? <span className="mt-0.5 hidden text-[11px] group-open/card:block">von 100</span> : <span className="sr-only"> von 100</span>}
    </span>
  );
}
