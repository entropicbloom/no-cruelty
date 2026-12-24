"use client";

import { useEffect } from "react";

/** A link to one product (`/coop/salami#id`) opens its card, and the folded list it may stand in. */
export default function OpenTarget() {
  useEffect(() => {
    const open = () => {
      const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      for (let d = target.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
      const card = target.querySelector("details");
      if (card) card.open = true;
      target.scrollIntoView({ block: "start" });
    };
    open();
    // a link of the router to a place on the same page changes the address without that event
    const clicked = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("a[href*='#']")) setTimeout(open, 60);
    };
    window.addEventListener("hashchange", open);
    document.addEventListener("click", clicked);
    return () => {
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", clicked);
    };
  }, []);
  return null;
}
