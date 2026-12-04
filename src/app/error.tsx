"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { LeakDropIcon } from "@/components/LeakDropIcon";

function classifyError(message: string): {
  code: string;
  title: string;
  detail: string;
} {
  const lower = message.toLowerCase();
  if (lower.includes("fetch") || lower.includes("network") || lower.includes("supabase")) {
    return {
      code: "503 · Connection issue",
      title: "Data is waking up or unreachable",
      detail: "The database or network paused briefly. Try again in a moment.",
    };
  }
  if (lower.includes("unauthorized") || lower.includes("auth")) {
    return {
      code: "401 · Session expired",
      title: "Authentication required",
      detail: "Please sign in again to access the private Referral Tracker.",
    };
  }
  return {
    code: "500 · Unexpected error",
    title: "Something went wrong on this page",
    detail: "An unexpected error occurred while rendering this view.",
  };
}

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const info = classifyError(error.message ?? "");

  return (
    <AppShell>
      <div className="mx-auto max-w-lg rounded-xl border border-rule bg-surface p-8">
        <div className="flex items-center gap-2.5">
          <LeakDropIcon className="size-4" />
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-leak-text">
            {info.code}
          </p>
        </div>
        <h1 className="mt-3 font-serif text-2xl text-ink">{info.title}</h1>
        <p className="mt-2 text-pretty text-sm text-muted">{info.detail}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-bg"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg border border-rule px-4 text-sm text-ink hover:bg-surface-2"
          >
            Return to Overview
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
