"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { linkTo } from "../lib/compare";
// products that left a kind of another group (kinds read through on 2026-12-25): their own group
import moved from "../data/moved.json";

/** Old addresses of one product, `/coop/salami#id`, go on to its page. One that is not on this page: to its group, which has all of them. */
export default function OpenTarget({ group }: { group?: string }) {
  const router = useRouter();
  // the links of a list do not load ahead, there are too many: once for all of them
  useEffect(() => router.prefetch("/produkt"), [router]);
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const home = (moved as Record<string, string>)[id] ?? group;
    if (document.getElementById(id)) location.replace(linkTo({ id }));
    else if (home && location.pathname !== home) location.replace(`${home}#${id}`);
  }, [group]);
  return null;
}
