import { AppShell } from "@/components/AppShell";

export default function TrackerLoading() {
  return (
    <AppShell>
      <div className="space-y-8" aria-busy="true" aria-label="Loading tracker">
        <div className="border-b border-rule pb-4">
          <div className="h-3 w-40 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-8 w-72 animate-pulse rounded bg-surface-2" />
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-rule bg-surface p-6 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
              <div className="h-8 w-20 animate-pulse rounded bg-surface-2" />
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-xl border border-rule bg-surface p-6">
          <div className="h-5 w-32 animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-surface-2" />
        </div>
      </div>
    </AppShell>
  );
}
