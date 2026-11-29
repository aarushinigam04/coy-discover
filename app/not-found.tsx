import Link from "next/link";

export default function NotFound() {
  return (
    <div className="h-[100dvh] w-full max-w-md mx-auto flex flex-col items-center justify-center px-6 bg-[#08080c] text-[#f5f5f7] text-center">
      <div className="w-full max-w-[310px] rounded-3xl border border-white/10 bg-[#12121b] p-7 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ff4d6d]">
          404
        </p>
        <h1 className="text-xl font-bold tracking-tight text-white">
          Page not found
        </h1>
        <p className="text-xs leading-relaxed text-white/55">
          That route doesn&apos;t exist in Coy Discover. Head back to the deck to
          keep swiping.
        </p>
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center rounded-full bg-[#ff4d6d] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
        >
          Back to Discover
        </Link>
      </div>
    </div>
  );
}
