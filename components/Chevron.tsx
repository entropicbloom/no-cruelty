/** Underlined link in running text */
export const A = "underline decoration-line underline-offset-2 hover:decoration-ink";

export function Chevron({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" className={`shrink-0 text-ink/40 transition-transform ${className ?? "group-open/card:rotate-180"}`} aria-label="Details">
      <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
