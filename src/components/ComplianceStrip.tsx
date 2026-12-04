import { Info } from "lucide-react";
import { COMPLIANCE_DATES } from "@/data/calendar";

export function ComplianceStrip() {
  return (
    <div
      aria-label="Indian compliance calendar"
      className="sticky top-14 z-20 border-b border-rule bg-surface/95 backdrop-blur-xs"
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-6 overflow-x-auto whitespace-nowrap py-2 text-xs">
          <span className="shrink-0 font-mono uppercase tracking-[0.06em] text-muted">
            Compliance windows
          </span>
          <div className="flex shrink-0 items-center gap-5">
            {COMPLIANCE_DATES.map((item) => (
              <div
                key={item.id}
                title={item.campaignHook}
                className="flex shrink-0 items-center gap-2 border-l border-rule pl-3"
              >
                <span
                  className="size-1.5 shrink-0 rounded-full bg-ink"
                  aria-hidden="true"
                />
                <span className="font-mono font-medium text-ink tabular-nums">
                  {item.label}
                </span>
                <span className="font-mono text-muted tabular-nums">
                  {item.cadence}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="group relative shrink-0">
          <button
            type="button"
            aria-label="Verify official dates before launch"
            className="flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:size-7"
          >
            <Info className="size-3.5" strokeWidth={1.5} />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute right-0 top-full z-30 mt-1.5 whitespace-nowrap rounded border border-rule bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink opacity-0 shadow-xs transition-[opacity,transform] duration-150 ease-out -translate-y-1 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none"
          >
            Verify official dates before launch
          </span>
        </div>
      </div>
    </div>
  );
}
