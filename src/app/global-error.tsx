"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#F4F1EA] p-6 text-[#141B2D]">
        <div className="max-w-md rounded-xl border border-black/15 bg-[#FBF9F4] p-8">
          <p className="font-mono text-xs uppercase tracking-wider text-[#B8322A]">
            Application error
          </p>
          <h1 className="mt-2 font-serif text-2xl">Unable to render The Ledger</h1>
          <p className="mt-2 text-sm text-black/65">
            A critical layout error occurred. Reload to recover.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#141B2D] px-4 text-sm font-medium text-[#F4F1EA]"
          >
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
