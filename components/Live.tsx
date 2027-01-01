"use client";
// A page of the app: drawn here once the data is loaded, the built in one or a newer one from the server.
import { Component, useEffect, useState, type ReactNode } from "react";
import { discard, ready } from "../lib/app-data";

type Views = (typeof import("../lib/app-views"))["default"];
/** kept, so that every later page is there at once: going back finds it where it was scrolled */
let loaded: Views | null = null;

/** Data from the server a page cannot take: back to the built in one. Else there is nothing to do but say so. */
const fail = (say: () => void) => void discard().then((was) => (was ? location.reload() : say()));
const Failed = () => (
  <p style={{ padding: "48px 24px" }}>
    Diese Seite konnte nicht geladen werden. <a href="/">Zum Start</a>
  </p>
);

class Guard extends Component<{ children: ReactNode }, { broken: boolean; failed: boolean }> {
  state = { broken: false, failed: false };
  static getDerivedStateFromError = () => ({ broken: true });
  componentDidCatch(error: unknown) {
    console.error(error);
    fail(() => this.setState({ failed: true }));
  }
  render() {
    return this.state.failed ? <Failed /> : this.state.broken ? null : this.props.children;
  }
}

export default function Live({ page, params }: { page: keyof Views; params?: Record<string, string> }) {
  const [views, setViews] = useState(() => loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (views) return;
    // only now: these modules read the data as they are loaded
    ready()
      .then(() => import("../lib/app-views"))
      .then((m) => setViews((loaded = m.default)))
      .catch((error) => {
        console.error(error);
        fail(() => setFailed(true));
      });
  }, [views]);
  if (failed) return <Failed />;
  const View = views?.[page];
  return View ? (
    <Guard key={page}>
      <View params={params} />
    </Guard>
  ) : null;
}
