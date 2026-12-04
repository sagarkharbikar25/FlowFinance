import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { LeakDropIcon } from "@/components/LeakDropIcon";

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto max-w-lg rounded-xl border border-rule bg-surface p-8">
        <div className="flex items-center gap-2.5">
          <LeakDropIcon className="size-4" />
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-leak-text">
            404 · Folio not found
          </p>
        </div>
        <h1 className="mt-3 font-serif text-2xl text-ink">
          This ledger page does not exist
        </h1>
        <p className="mt-2 text-pretty text-sm text-muted">
          The link may be mistyped or the referral code is no longer active.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-bg"
          >
            Return to Overview
          </Link>
          <Link
            href="/funnel-lab"
            className="inline-flex h-11 items-center rounded-lg border border-rule px-4 text-sm text-ink hover:bg-surface-2"
          >
            Open Funnel Lab
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
