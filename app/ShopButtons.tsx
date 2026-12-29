"use client";

import { STORE_LOGO } from "../components/StoreLogos";
import { STORES } from "../lib/base";
import { setShop, useShop } from "../lib/useShop";

/** All five shops at once: a tap chooses, another one on the same shop clears it. Never required. */
export default function ShopButtons() {
  const shop = useShop();
  return (
    <div data-nosnippet="" role="group" aria-labelledby="laden" className="flex flex-col gap-2">
      <p id="laden" className="px-1 text-[15px] text-muted lg:px-0">
        Wo kaufst du ein?
      </p>
      <div className="grid grid-cols-5 gap-1.5 lg:gap-3">
        {STORES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={shop === s.id}
            onClick={() => setShop(shop === s.id ? null : s.id)}
            className={`flex h-12 items-center lg:h-[72px] justify-center rounded-xl border-[2.5px] px-1 ${shop === s.id ? "border-ink bg-white" : "border-transparent bg-soft"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={STORE_LOGO[s.id]} alt={s.name} className={`max-h-[26px] max-w-full lg:max-h-[34px] lg:max-w-[70%] object-contain transition-opacity ${shop && shop !== s.id ? "opacity-40" : ""}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
