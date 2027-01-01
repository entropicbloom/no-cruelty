"use client";
// Only in the iOS and Android app: Android's back button and newer product data from the server.
import { useEffect, useState } from "react";
import { SERVER } from "../lib/app";

export default function AppShell() {
  /** the server's data can only be read by a newer version of the app */
  const [old, setOld] = useState(false);

  useEffect(() => {
    // asked of process.env right here, so that the website's build leaves out what this loads
    if (!process.env.NEXT_PUBLIC_APP) return;
    let over = false, busy = false, waiting = false;
    // a jump to a field or a card ends below the status bar, not behind the strip there
    document.documentElement.style.scrollPaddingTop = "env(safe-area-inset-top)";
    // the text versions of the pages are not in the app: the website's
    const text = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.origin !== location.origin || !/\.(md|txt)$/.test(a.pathname)) return;
      e.preventDefault();
      // not on to `next` below: it would also load the address in the app
      e.stopImmediatePropagation();
      // an address outside the app: the system opens it in the browser
      location.assign(SERVER + a.pathname);
    };
    // Newer data never changes the page on the screen: it counts from the next page on, which is then loaded anew.
    // Not while a scan or a search stands there, that would be lost.
    const next = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!waiting || !a || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
      if (document.querySelector("[data-scan]") || [...document.querySelectorAll("input")].some((i) => i.type !== "file" && i.value)) return;
      e.preventDefault();
      e.stopPropagation();
      location.assign(a.href);
    };
    async function check() {
      if (busy) return;
      busy = true;
      try {
        const got = await (await import("../lib/app-data")).update();
        if (!over) {
          setOld(got === "old");
          waiting ||= got === "new";
        }
      } catch {
        // without a network: what is there stays
      }
      busy = false;
    }
    void check();
    const seen = () => document.visibilityState === "visible" && void check();
    // a photo or logo added since: from the server
    const missing = (e: Event) => {
      const img = e.target as HTMLImageElement;
      if (img.tagName === "IMG" && img.src.startsWith(`${location.origin}/products/`)) img.src = SERVER + new URL(img.src).pathname;
    };
    document.addEventListener("visibilitychange", seen);
    addEventListener("online", seen);
    addEventListener("error", missing, true);
    // iOS moves the page up under its keyboard and the strip with it: keep it under the clock
    const follow = () => {
      const strip = document.getElementById("status-bar");
      if (strip) strip.style.transform = `translateY(${window.visualViewport!.offsetTop}px)`;
    };
    window.visualViewport?.addEventListener("scroll", follow);
    window.visualViewport?.addEventListener("resize", follow);
    addEventListener("click", text, true);
    addEventListener("click", next, true);

    // as in a browser: back one page; on the first one the app goes to the background
    const back = import("@capacitor/app").then(({ App }) => App.addListener("backButton", ({ canGoBack }) => (canGoBack ? history.back() : void App.minimizeApp())));
    back.catch(() => {});
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", seen);
      removeEventListener("online", seen);
      removeEventListener("error", missing, true);
      window.visualViewport?.removeEventListener("scroll", follow);
      window.visualViewport?.removeEventListener("resize", follow);
      removeEventListener("click", text, true);
      removeEventListener("click", next, true);
      void back.then((l) => l.remove()).catch(() => {});
    };
  }, []);

  // styles of its own, not utility classes: the website's style sheet would get them too
  const strip = (edge: "top" | "bottom"): React.CSSProperties => ({ position: "fixed", insetInline: 0, [edge]: 0, height: `env(safe-area-inset-${edge})`, background: "#fff", zIndex: 50, pointerEvents: "none" });
  return (
    <>
      <div id="status-bar" aria-hidden style={strip("top")} />
      {/* Android's buttons and the iPhone's home bar: the page does not show through behind them */}
      <div aria-hidden style={strip("bottom")} />
      {old && (
        <p role="status" style={{ background: "var(--ink)", color: "#fff", padding: "8px 16px", textAlign: "center", fontSize: 14 }}>
          Bitte die App aktualisieren, sonst bleiben die Werte alt.
        </p>
      )}
    </>
  );
}
