import { COMPLIANCE_DATES } from "@/data/calendar";

export function ComplianceStrip() {
  return (
    <div
      aria-label="Indian compliance calendar"
      className="sticky top-14 z-20 border-b border-rule bg-surface/95 backdrop-blur-xs"
    >
      <div className="mx-auto flex max-w-[1200px] items-center gap-6 overflow-x-auto px-4 py-2 text-xs sm:px-6">
        <span className="shrink-0 font-mono uppercase tracking-[0.06em] text-muted">
          Compliance windows
        </span>
        <div className="flex items-center gap-5">
          {COMPLIANCE_DATES.map((item) => (
            <div
              key={item.id}
              title={item.campaignHook}
              className="flex shrink-0 items-center gap-2 border-l border-rule pl-3"
            >
              <span className="size-1.5 rounded-full bg-ink" aria-hidden="true" />
              <span className="font-mono font-medium text-ink tabular-nums">
                {item.label}
              </span>
              <span className="font-mono text-muted tabular-nums">
                {item.cadence}
              </span>
            </div>
          ))}
        </div>
        <span className="ml-auto hidden shrink-0 font-mono text-[11px] text-faint lg:inline">
          Verify statutory dates before launch
        </span>
      </div>
    </div>
  );
}
