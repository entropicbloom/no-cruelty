"use client";

import { useEffect } from "react";
// products that left a kind of another group (kinds read through on 2026-12-25): their own group
import moved from "../data/moved.json";

/** A link to one product (`/coop/salami#id`) opens its card, and the folded list it may stand in. */
export default function OpenTarget({ group }: { /** page of the whole group, which knows where each of its products stands now */ group?: string }) {
  useEffect(() => {
    const open = () => {
      if (location.hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      // an old address whose product has moved to another kind
      const home = (moved as Record<string, string>)[location.hash.slice(1)] ?? group;
      if (!target) return void (home && location.pathname !== home && location.replace(home + location.hash));
      // on the page of a group the card stands with its narrow kind
      const page = target.dataset.page;
      if (page) return location.replace(page);
      for (let d = target.closest("details") as HTMLDetailsElement | null; d; d = d.parentElement?.closest("details") ?? null) d.open = true;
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
  }, [group]);
  return null;
}
