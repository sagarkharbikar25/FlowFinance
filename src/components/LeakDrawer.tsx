"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { FunnelLeak, StageKey } from "@/model/funnel";
import { formatCount, formatRate } from "@/lib/format";
import { LeakDropIcon } from "./LeakDropIcon";

const STAGE_LABELS: Record<StageKey, string> = {
  awareness: "Awareness",
  visit: "Visit",
  signup: "Signup",
  activated: "Activated",
  paid: "Paid",
  retained: "Retained",
};

const LEAK_DIAGNOSTICS: Record<
  string,
  { cause: string; fix: string; uplift: string }
> = {
  "awareness->visit": {
    cause: "Generic messaging outside GST/compliance windows fails to earn clicks.",
    fix: "Anchor outreach 5 days before GSTR-1 (11th) and GSTR-3B (20th) with a single-click reconciliation preview.",
    uplift: "+4–6% visit rate",
  },
  "visit->signup": {
    cause: "Long onboarding forms before showing multi-client ledger value.",
    fix: "Offer an interactive sample CA ledger with zero-signup preview, then 2-field trial start.",
    uplift: "+5% signup rate",
  },
  "signup->activated": {
    cause: "New users stall when importing their first client bank statement.",
    fix: "Ship pre-mapped Indian bank & Tally/GST templates during first-run checklist.",
    uplift: "+10% activation",
  },
  "activated->paid": {
    cause: "Value is proven on one client, but team-wide billing feels premature.",
    fix: "Introduce a CA partner starter tier bundled with 5 client seats.",
    uplift: "+6% paid conversion",
  },
  "paid->retained": {
    cause: "Post-filing quiet periods reduce weekly habit loop.",
    fix: "Automated weekly cashflow & TDS alert digest keeps partners returning between filings.",
    uplift: "+3% monthly retention",
  },
};

export function LeakDrawer({
  leak,
  onClose,
}: {
  leak: FunnelLeak | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!leak) return;
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leak, onClose]);

  if (!leak) return null;

  const key = `${leak.fromStage}->${leak.toStage}`;
  const diag = LEAK_DIAGNOSTICS[key] ?? {
    cause: "Stage friction between funnel steps.",
    fix: "Simplify transition and align with compliance calendar timing.",
    uplift: "+3–5% stage conversion",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Funnel leak diagnostics"
      className="fixed inset-0 z-50 flex justify-end bg-[rgba(20,27,45,0.4)]"
      onClick={onClose}
    >
      <aside
        className="flex h-dvh w-full max-w-[420px] flex-col border-l border-rule bg-surface p-6 shadow-[0_8px_24px_rgba(20,27,45,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-rule pb-4">
          <div className="flex items-center gap-2.5">
            <LeakDropIcon className="size-4" />
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-leak-text">
                Funnel leak
              </p>
              <h2 className="font-serif text-xl text-ink">
                {STAGE_LABELS[leak.fromStage]} → {STAGE_LABELS[leak.toStage]}
              </h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close leak diagnostics"
            className="flex size-9 items-center justify-center rounded-lg border border-rule text-muted hover:border-ink hover:text-ink"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-b border-rule pb-6">
          <div>
            <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Dropped users
            </dt>
            <dd className="mt-1 font-serif text-2xl text-leak-text tabular-nums">
              {formatCount(leak.droppedUsers)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Drop rate
            </dt>
            <dd className="mt-1 font-serif text-2xl text-ink tabular-nums">
              {formatRate(leak.dropRate * 100)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 space-y-5 text-sm">
          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Root cause
            </h3>
            <p className="mt-1.5 text-pretty leading-relaxed text-ink">
              {diag.cause}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Recommended fix
            </h3>
            <p className="mt-1.5 text-pretty leading-relaxed text-ink">
              {diag.fix}
            </p>
          </div>

          <div className="rounded-lg border border-rule bg-bg p-4">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Expected uplift
            </p>
            <p className="mt-1 font-mono text-sm font-medium text-ink tabular-nums">
              {diag.uplift}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
