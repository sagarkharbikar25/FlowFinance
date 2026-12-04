import { AppShell } from "@/components/AppShell";
import { ChannelLedger } from "@/components/ChannelLedger";
import { CHANNELS, REJECTED_CHANNELS } from "@/data/channels";

export default function ChannelsPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="border-b border-rule pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 03 · Channels
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            Channel Scorecard &amp; Rejected Options
          </h1>
          <p className="mt-2 max-w-[68ch] text-pretty text-sm text-muted">
            Channels scored by unit economics and compliance-window fit. Rejected options are documented to keep acquisition focused and spam-free.
          </p>
        </div>

        <ChannelLedger channels={CHANNELS} />

        <section className="rounded-xl border border-rule bg-surface p-6">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-leak-text">
            Explicitly rejected
          </p>
          <h2 className="mt-1 font-serif text-xl text-ink">
            Channels Excluded From Phase 1
          </h2>

          <div className="mt-4 divide-y divide-rule border-t border-rule">
            {REJECTED_CHANNELS.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="shrink-0">
                  <p className="font-medium text-ink">{item.name}</p>
                  <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                    {item.group}
                  </p>
                </div>
                <p className="max-w-xl text-pretty text-sm text-muted">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
