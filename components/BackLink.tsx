import Link from "next/link";

export default function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-ml-1 inline-flex items-center gap-1.5 py-2 pr-3 text-[15px] text-muted hover:text-ink">
      <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden>
        <path d="M15 7H2M7 1 1 7l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </Link>
  );
}
