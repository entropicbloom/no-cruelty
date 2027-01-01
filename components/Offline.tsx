"use client";
// The version on the home screen: keeps a copy for the shop without a network, and makes sure nobody stays on an old one.
import { useEffect, useState } from "react";
import { loadReader } from "../lib/barcode";

const BUILD = process.env.NEXT_PUBLIC_BUILD ?? "", DATE = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";
const AWAY = 30 * 60_000, AGAIN = 10 * 60_000;
const onHomeScreen = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

/** Everything the start page needs, in a cache of its own; "/" last, so that a copy is whole or does not count. Goes on where it was cut off. */
async function keep() {
  const cache = await caches.open(`tw-${BUILD}`);
  if (!(await cache.match("/"))) {
    const html = await (await fetch("/", { cache: "no-cache" })).text();
    // a newer one went live meanwhile: that one will be kept after the next start
    if (!html.includes(`data-build="${BUILD}"`)) return;
    // loads the parts that come with the first scan
    await Promise.all([import("@/data/scan-products.json"), import("@/data/scan-others.json"), loadReader()]);
    const used = performance.getEntriesByType("resource").map((e) => new URL(e.name)).filter((u) => u.origin === location.origin && u.pathname.startsWith("/_next/static/")).map((u) => u.pathname);
    if (!used.some((u) => u.endsWith(".wasm"))) return;
    const named = [...html.matchAll(/(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\\\s<>)]+/g)].map(([u]) => (u.startsWith("/") ? u : `/_next/${u}`));
    const images = [...document.images].map((i) => new URL(i.src, location.href)).filter((u) => u.origin === location.origin && u.protocol.startsWith("http")).map((u) => u.pathname);
    const names = Array.from({ length: 100 }, (_, i) => `/strichcodes/${String(i).padStart(2, "0")}.json`);
    const todo = [...new Set([...used, ...named, ...images, ...names])];
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let url = todo.pop(); url; url = todo.pop()) {
          if (await cache.match(url)) continue;
          const res = await fetch(url, url.startsWith("/_next/") ? {} : { cache: "no-cache" });
          if (!res.ok) throw new Error(`${res.status} ${url}`);
          await cache.put(url, res);
        }
      }),
    );
    await cache.put("/", new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
  }
  for (const name of await caches.keys()) if (name.startsWith("tw-") && name !== `tw-${BUILD}`) await caches.delete(name);
}

/** Which build is live; null without a network */
const live = () =>
  fetch("/version.json", { cache: "no-store", signal: AbortSignal.timeout?.(8000) })
    .then(async (r) => (r.ok ? ((await r.json()) as { build: string }).build : null))
    .catch(() => null);

export default function Offline() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    if (!BUILD || !onHomeScreen() || !("serviceWorker" in navigator)) return;
    performance.setResourceTimingBufferSize?.(1000);
    let hidden = 0, keeping = false;
    void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    async function check(away: number) {
      const now = await live();
      setOff(now === null && !(await live()));
      if (now === null) return;
      if (now !== BUILD) {
        // not while scanning, and not in front of a fresh result; a build that does not come yet is asked for again later
        if (away < AWAY && (document.querySelector("[data-scan]") || [...document.querySelectorAll("input")].some((i) => i.type !== "file" && i.value))) return;
        const key = `tw-reload-${now}`;
        if (Date.now() - Number(sessionStorage.getItem(key) ?? 0) < AGAIN) return;
        sessionStorage.setItem(key, String(Date.now()));
        return location.reload();
      }
      if (keeping) return;
      keeping = true;
      // cut off: goes on with the next check
      await keep().catch(() => {});
      keeping = false;
    }
    const first = setTimeout(() => void check(0), 2500);
    const seen = () => {
      if (document.visibilityState === "hidden") hidden = Date.now();
      else void check(hidden ? Date.now() - hidden : 0);
    };
    const on = () => void check(0), gone = () => setOff(true);
    document.addEventListener("visibilitychange", seen);
    addEventListener("online", on);
    addEventListener("offline", gone);
    return () => {
      clearTimeout(first);
      document.removeEventListener("visibilitychange", seen);
      removeEventListener("online", on);
      removeEventListener("offline", gone);
    };
  }, []);
  if (!off) return null;
  return (
    <p role="status" className="fixed inset-x-0 bottom-0 z-40 bg-ink px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 text-center text-[14px] text-paper">
      Offline, Stand {new Date(DATE).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" })}
    </p>
  );
}
