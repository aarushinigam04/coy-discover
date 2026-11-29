"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="h-[100dvh] w-full max-w-md mx-auto flex flex-col items-center justify-center px-6 bg-[#08080c] text-[#f5f5f7] text-center">
      <div className="w-full max-w-[310px] rounded-3xl border border-white/10 bg-[#12121b] p-7 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ff4d6d]">
          Error
        </p>
        <h1 className="text-xl font-bold tracking-tight text-white">
          Something went wrong
        </h1>
        <p className="text-xs leading-relaxed text-white/55">
          An unexpected error interrupted this screen. Your saved swipes and
          matches are safe.
        </p>
        <button
          type="button"
          onClick={reset}
          className="w-full rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#08080c] transition-opacity hover:opacity-90"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
