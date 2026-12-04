import { AppShell } from "@/components/AppShell";
import { ROADMAP_ITEMS } from "@/data/calendar";

export default function RoadmapPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="border-b border-rule pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 06 · Roadmap
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            30 / 60 / 90-Day Execution Roadmap
          </h1>
          <p className="mt-2 max-w-[68ch] text-pretty text-sm text-muted">
            Every campaign milestone is anchored to Indian GST and advance-tax compliance windows.
          </p>
        </div>

        <div className="divide-y divide-rule rounded-xl border border-rule bg-surface">
          {ROADMAP_ITEMS.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4 md:items-center"
            >
              <div>
                <span className="inline-block rounded border border-ink px-2.5 py-0.5 font-mono text-xs font-medium text-ink">
                  {item.window}
                </span>
                <p className="mt-2 font-mono text-xs text-muted">
                  Anchor: {item.complianceAnchor}
                </p>
              </div>

              <div className="md:col-span-2">
                <h2 className="font-serif text-xl text-ink">{item.title}</h2>
                <p className="mt-1 text-sm text-muted">
                  Owner: <span className="text-ink">{item.owner}</span>
                </p>
              </div>

              <div className="md:text-right">
                <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                  Target metric
                </p>
                <p className="mt-1 font-mono text-sm font-medium text-ink tabular-nums">
                  {item.metricTarget}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
