"use client";
// A page of the app: drawn here once the data is loaded, the built in one or a newer one from the server.
import { useEffect, useState } from "react";
import { ready } from "../lib/app-data";

type Views = (typeof import("../lib/app-views"))["default"];
/** kept, so that every later page is there at once: going back finds it where it was scrolled */
let loaded: Views | null = null;

export default function Live({ page, params }: { page: keyof Views; params?: Record<string, string> }) {
  const [views, setViews] = useState(() => loaded);
  useEffect(() => {
    if (views) return;
    // only now: these modules read the data as they are loaded
    void ready()
      .then(() => import("../lib/app-views"))
      .then((m) => setViews((loaded = m.default)));
  }, [views]);
  const View = views?.[page];
  return View ? <View params={params} /> : null;
}
