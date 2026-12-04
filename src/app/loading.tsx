import { AppShell } from "@/components/AppShell";

export default function Loading() {
  return (
    <AppShell>
      <div className="space-y-8" aria-busy="true" aria-label="Loading page">
        <div className="border-b border-rule pb-4">
          <div className="h-3 w-32 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-8 w-64 animate-pulse rounded bg-surface-2" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-xl border border-rule bg-surface lg:col-span-2" />
          <div className="flex flex-col justify-between divide-y divide-rule rounded-xl border border-rule bg-surface p-6">
            <div className="space-y-2 pb-5">
              <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
              <div className="h-9 w-24 animate-pulse rounded bg-surface-2" />
            </div>
            <div className="space-y-2 py-5">
              <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
              <div className="h-9 w-32 animate-pulse rounded bg-surface-2" />
            </div>
            <div className="space-y-2 pt-5">
              <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
              <div className="h-9 w-36 animate-pulse rounded bg-surface-2" />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
