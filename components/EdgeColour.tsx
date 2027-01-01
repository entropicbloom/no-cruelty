"use client";

// The status bar of the phone takes the colour the page has at its upper edge: the field, or white below the camera.
import { useEffect } from "react";

export default function EdgeColour() {
  useEffect(() => {
    let due = 0;
    const paint = () => {
      due = 0;
      // in the app the page draws the strip under the phone's status bar itself (components/AppShell.tsx)
      const bar = document.getElementById("status-bar");
      const seen = document.elementsFromPoint(innerWidth / 2, (bar?.offsetHeight ?? 0) + 1).map((e) => getComputedStyle(e).backgroundColor).find((c) => c.startsWith("rgb("));
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (seen && meta && meta.content !== seen) meta.content = seen;
      if (seen && bar) bar.style.background = seen;
    };
    const soon = () => void (due ||= requestAnimationFrame(paint));
    const changes = new MutationObserver(soon);
    changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "data-scan", "data-result"] });
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    soon();
    return () => {
      cancelAnimationFrame(due);
      changes.disconnect();
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, []);
  return null;
}
