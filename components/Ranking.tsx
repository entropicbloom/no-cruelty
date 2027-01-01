// The cards of a ranking, shared by the page of one shop and the ranking over all shops.
import Link from "next/link";
import { kindsOf, linkTo, short } from "../lib/compare";
import { FishSigns } from "./FishSigns";
import { LabelLogo } from "./LabelLogo";
import { A, Chevron } from "./Chevron";
import { Arrow } from "./Compare";
import { Fold } from "./Fold";
import { ScoreBox } from "./ScoreBox";
import { STORE_LOGO } from "./StoreLogos";
import { OUR_CALL, catalog, getStore, ratedAnimal, welfareScore, type AnimalKey, type ShopItem } from "../lib/shop";
import { compared, fishOffers } from "../lib/offers";

const sourceById = new Map(catalog.sources.map((s) => [s.id, s]));
export { A };

/** The shop's logo, only where products of several shops stand together */
function Shop({ it }: { it: ShopItem }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={STORE_LOGO[it.store]} alt={getStore(it.store)?.name} className="h-[18px] w-12 shrink-0 object-contain object-left" />;
}

/** For derived ratings the rail shows the animal the rating comes from (e.g. a beef Landjäger shows a cow). */
const railAnimal = (it: ShopItem): AnimalKey => ratedAnimal(it.category, it.ratedAs, it.kind); // on a sort page the item may come from another category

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
  /** id of the page: no link to itself */ page?: string;
}
export function Items({ items, big, shops, page }: Look & { items: ShopItem[] }) {
  const runs: ShopItem[][] = [];
  for (const it of items) {
    const last = runs[runs.length - 1];
    if (last && tieKey(last[0]) === tieKey(it)) last.push(it);
    else runs.push([it]);
  }
  const min = big ? 4 : 3;
  return (
    <div className="space-y-2.5">
      {runs.map((run) => (run.length >= min ? <Group key={run[0].id} items={run} big={big} shops={shops} page={page} /> : run.map((it) => <Tile key={it.id} item={it} big={big} shops={shops} page={page} />)))}
    </div>
  );
}

/** The whole list of a group in short lines: each leads to the page of its narrow kind, where its card stands. */
export function Rows({ items }: { items: ShopItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((it) => {
        const own = kindsOf({ o: it.sorts }).length > 0;
        return (
          <li key={it.id} id={own ? it.id : undefined} data-page={own ? linkTo(short(it)) : undefined}>
            <Link href={own ? linkTo(short(it)) : `#${it.id}`} prefetch={false} className="flex items-center gap-3 py-2">
              {!noValue(it) && <Box it={it} />}
              <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug">
                {it.label}
                {it.fish ? <FishSigns code={it.fish.code} /> : <Verdict it={it} className="font-normal" />}
              </span>
              <Arrow />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const CARD = "rounded-2xl border bg-white";

function Box({ it, opens }: { it: ShopItem; opens?: boolean }) {
  return (
    <ScoreBox
      grade={it.grade}
      points={it.kind === "none" ? null : it.points}
      floor={it.kind === "floor"}
      estimate={it.kind === "estimate"}
      opens={opens}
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

function Group({ items, big, shops, page }: Look & { items: ShopItem[] }) {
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
            <Fold {...folded(it, page)}>
              <summary className="flex min-h-[46px] cursor-pointer items-center gap-3 px-3.5 py-2">
                {shops && <Shop it={it} />}
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-snug">{it.label}</span>
                  {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : !rated && <Verdict it={it} />}
                </span>
                <LabelLogo item={it} size={26} />
                <Chevron />
              </summary>
            </Fold>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What a card needs when it is opened: sent as data, drawn in the browser (components/Fold.tsx). Keeps long lists light. */
function folded(it: ShopItem, page?: string) {
  const { at, offer } = compared(it), src = it.sourceId ? sourceById.get(it.sourceId) : undefined;
  const { search: _s, sorts: _o, packName: _p, evidence, ...rest } = it as ShopItem & { search?: unknown; packName?: unknown };
  return {
    it: { ...rest, evidence: evidence.slice(0, 4) } as ShopItem,
    at, offer, page,
    others: fishOffers(it),
    src: src && { name: src.name, url: src.url },
    animal: railAnimal(it),
  };
}

function Tile({ item: it, big, shops, page }: Look & { item: ShopItem }) {
  return (
    <div id={it.id} className="scroll-mt-6">
      <Fold {...folded(it, page)} className={`${CARD} ${big ? "border-ink/30" : "border-line"}`}>
        <summary className="flex cursor-pointer items-center gap-3 p-3">
          {!noValue(it) && <Box it={it} opens />}
          <span className="min-w-0 flex-1">
            {shops && <Shop it={it} />}
            <span className={`block font-medium leading-snug text-[16.5px] group-open/card:text-[19px]`}>{it.label}</span>
            {it.fish ? <FishSigns code={it.fish.code} className="mt-0.5" /> : <Verdict it={it} className="mt-0.5" />}
            {/* opened on a phone, the logo stands below: beside it the name runs over many lines */}
            <span className="mt-1.5 hidden max-sm:group-open/card:flex">
              <LabelLogo item={it} size={32} />
            </span>
          </span>
          <span className="shrink-0 max-sm:group-open/card:hidden">
            <LabelLogo item={it} size={big ? 44 : 38} />
          </span>
          <Chevron />
        </summary>
      </Fold>
    </div>
  );
}

