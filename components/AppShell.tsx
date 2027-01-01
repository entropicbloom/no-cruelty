"use client";
// Only in the iOS and Android app: Android's back button, newer product data from the server, and what the built in pages lack.
import { useEffect, useState } from "react";
import { SERVER } from "../lib/app";

const online = (path: string, hash = "") => SERVER + path.replace(/(?<=.)\/$/, "") + hash;

export default function AppShell() {
  const [old, setOld] = useState(false);
  /** newer data is in use; the ranking pages are still those of the installed version */
  const [newer, setNewer] = useState("");

  useEffect(() => {
    // asked of process.env right here, so that the website's build leaves out what this loads
    if (!process.env.NEXT_PUBLIC_APP) return;
    const data = import("../lib/app-data");
    let ids = new Set<string>(), over = false, busy = false;
    const look = async () => setNewerThan((ids = await (await data).changed()));
    const setNewerThan = (set: Set<string>) => {
      const path = location.pathname;
      if (!over) setNewer(set.size && !["/", "/scan/", "/datenschutz/"].includes(path) ? online(path) : "");
    };
    async function check() {
      if (busy) return;
      busy = true;
      try {
        const got = await (await data).update();
        if (!over) setOld(got === "old");
      } catch {
        // without a network: what is there stays
      }
      await look().catch(() => {});
      busy = false;
    }
    void check();
    const seen = () => document.visibilityState === "visible" && void check();
    const moved = () => requestAnimationFrame(() => setNewerThan(ids));
    // a card that changed since this version: shown by the website, not by the built in page
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.origin === location.origin && ids.has(decodeURIComponent(a.hash.slice(1)))) {
        e.preventDefault();
        e.stopPropagation();
        window.open(online(a.pathname, a.hash), "_blank");
      }
      moved();
    };
    // a photo or logo added since: from the server
    const missing = (e: Event) => {
      const img = e.target as HTMLImageElement;
      if (img.tagName === "IMG" && img.src.startsWith(`${location.origin}/products/`)) img.src = SERVER + new URL(img.src).pathname;
    };
    document.addEventListener("visibilitychange", seen);
    addEventListener("online", seen);
    addEventListener("popstate", moved);
    addEventListener("click", click, true);
    addEventListener("error", missing, true);

    // as in a browser: back one page; on the first one the app goes to the background
    const back = import("@capacitor/app").then(({ App }) => App.addListener("backButton", ({ canGoBack }) => (canGoBack ? history.back() : void App.minimizeApp())));
    back.catch(() => {});
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", seen);
      removeEventListener("online", seen);
      removeEventListener("popstate", moved);
      removeEventListener("click", click, true);
      removeEventListener("error", missing, true);
      void back.then((l) => l.remove()).catch(() => {});
    };
  }, []);

  const line = "block bg-ink px-4 py-2 text-center text-[14px] text-paper";
  return (
    <>
      <div id="status-bar" aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[var(--top)] bg-white" />
      {/* Android's buttons and the iPhone's home bar: the page does not show through behind them */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-[var(--bottom)] bg-white" />
      {old ? (
        <p role="status" className={line}>
          Bitte die App aktualisieren, sonst bleiben die Werte alt.
        </p>
      ) : (
        newer && (
          <a href={newer} target="_blank" rel="noreferrer" className={line}>
            Neuere Werte auf <span className="underline">tierwohlcheck.ch</span>
          </a>
        )
      )}
    </>
  );
}
