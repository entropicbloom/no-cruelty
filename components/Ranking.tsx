// The cards of a ranking, shared by the page of one shop and the ranking over all shops.
import Link from "next/link";
import { linkTo } from "../lib/compare";
import { FishSigns } from "./FishSigns";
import { LabelLogo } from "./LabelLogo";
import { A } from "./Chevron";
import { Arrow } from "./Compare";
import { ScoreBox } from "./ScoreBox";
import { STORE_LOGO } from "./StoreLogos";
import { OUR_CALL, getStore, welfareScore, type ShopItem } from "../lib/base";
export { A };

/** The shop's logo, only where products of several shops stand together */
function Shop({ it }: { it: ShopItem }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={STORE_LOGO[it.store]} alt={getStore(it.store)?.name} className="h-[18px] w-12 shrink-0 object-contain object-left" />;
}

/** The one line under a name: only what the number alone would hide. Grade, year and basis stand behind «Warum dieser Wert?». */
function verdict(it: ShopItem): { text: string } | null {
  if (it.kind === "estimate") return { text: OUR_CALL };
  if (it.points != null && it.kind === "floor") return { text: "Mindestwert, kann höher sein" };
  if (it.catch) return { text: `Fang: ${it.catch}${it.fairFish ? ` (fair-fish: ${it.fairFish.score} von 10)` : ""}` };
  return null;
}

/** Same box and same verdict: such products share one card (farmed fish with a line of signs each; wild fish and unrated products have no box at all). */
function tieKey(it: ShopItem): string {
  if (it.fish) return "fish";
  if (!hasValue(it)) return "none";
  return [it.kind === "floor", it.kind === "estimate", welfareScore(it.points!), verdict(it)?.text].join("|");
}

/** Fish and seafood never have a value: no circle with a «?» */
const noValue = (it: ShopItem) => !!it.fish || !!it.catch || it.category === "fish_seafood";
const hasValue = (it: ShopItem) => it.kind !== "none" && it.points != null;

/** A section of the ranking: three or more products in a row with the same value become one card with a line per product. */
interface Look {
  big?: boolean;
  shops?: boolean;
}
export function Items({ items, big, shops }: Look & { items: ShopItem[] }) {
  const runs: ShopItem[][] = [];
  for (const it of items) {
    const last = runs[runs.length - 1];
    if (last && tieKey(last[0]) === tieKey(it)) last.push(it);
    else runs.push([it]);
  }
  const min = big ? 4 : 3;
  return (
    <div className="space-y-2.5">
      {runs.map((run) => (run.length >= min ? <Group key={run[0].id} items={run} big={big} shops={shops} /> : run.map((it) => <Tile key={it.id} item={it} big={big} shops={shops} />)))}
    </div>
  );
}

/** The whole list of a group in short lines */
export function Rows({ items }: { items: ShopItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((it) => (
          <li key={it.id} id={it.id}>
            <Link href={linkTo(it)} prefetch={false} className="flex items-center gap-3 py-2">
              {!noValue(it) && <Box it={it} />}
              <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug">
                {it.label}
                {it.fish ? <FishSigns code={it.fish.code} /> : <Verdict it={it} className="font-normal" />}
              </span>
              <Arrow />
            </Link>
          </li>
      ))}
    </ul>
  );
}

const CARD = "rounded-2xl border bg-white";

function Box({ it }: { it: ShopItem }) {
  return (
    <ScoreBox
      grade={it.grade}
      points={it.kind === "none" ? null : it.points}
      floor={it.kind === "floor"}
      estimate={it.kind === "estimate"}
    />
  );
}

function Verdict({ it, className = "" }: { it: ShopItem; className?: string }) {
  const v = verdict(it);
  if (!v) return null;
  return (
    <span className={`block text-[13.5px] leading-snug text-muted ${className}`}>{v.text}</span>
  );
}

function Group({ items, big, shops }: Look & { items: ShopItem[] }) {
  const first = items[0];
  const rated = hasValue(first);
  return (
    <div className={`${CARD} overflow-hidden ${big ? "border-ink/30" : "border-line"}`}>
      {rated && (
        <div className="flex items-center gap-3 border-b border-line p-3">
          <Box it={first} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] text-muted">{items.length} Produkte</span>
            <Verdict it={first} />
          </span>
        </div>
      )}
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.id} id={it.id} className="scroll-mt-6">
            <Link href={linkTo(it)} prefetch={false} className="flex min-h-[46px] items-center gap-3 px-3.5 py-2 active:translate-y-px">
              {shops && <Shop it={it} />}
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-medium leading-snug">{it.label}</span>
                {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : !rated && <Verdict it={it} />}
              </span>
              <LabelLogo item={it} size={26} />
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tile({ item: it, big, shops }: Look & { item: ShopItem }) {
  return (
    <Link id={it.id} href={linkTo(it)} prefetch={false} className={`${CARD} ${big ? "border-ink/30" : "border-line"} flex scroll-mt-6 items-center gap-3 p-3 pr-4 active:translate-y-px`}>
      {!noValue(it) && <Box it={it} />}
      <span className="min-w-0 flex-1">
        {shops && <Shop it={it} />}
        <span className="block text-[16.5px] font-medium leading-snug">{it.label}</span>
        {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : <Verdict it={it} className="mt-0.5" />}
      </span>
      <LabelLogo item={it} size={big ? 44 : 38} />
      <Arrow />
    </Link>
  );
}
