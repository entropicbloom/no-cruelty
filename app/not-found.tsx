import Link from "next/link";
import { PageField } from "../components/Field";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pb-12 sm:pt-2">
      <PageField animal="sheep" title="Seite nicht gefunden" />
      <Link href="/" className="mt-6 flex h-16 items-center justify-center rounded-full bg-ink text-[19px] font-bold text-white">
        Zum Start
      </Link>
    </main>
  );
}
