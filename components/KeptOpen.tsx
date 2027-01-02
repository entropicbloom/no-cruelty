"use client";

import { useState } from "react";

const opened = new Set<string>();

/** A folded list that is still open on the way back from a product */
export default function KeptOpen({ name, children, ...rest }: { /** unique over all pages */ name: string } & React.ComponentProps<"details">) {
  const [open] = useState(() => opened.has(name));
  return (
    <details {...rest} open={open} onToggle={(e) => e.target === e.currentTarget && (e.currentTarget.open ? opened.add(name) : opened.delete(name))}>
      {children}
    </details>
  );
}
