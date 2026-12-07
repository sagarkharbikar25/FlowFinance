"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";

const TOUR_STEPS = [
  {
    step: "01 / 04",
    title: "Read the Funnel Flow Map",
    body: "The river traces users from Awareness to Retained. Click any coral drop (or the Biggest Leak bar) to inspect the root cause, fix, and expected uplift.",
    href: "/",
    cta: "View Overview",
  },
  {
    step: "02 / 04",
    title: "Simulate Scenarios in Funnel Lab",
    body: "Drag budget, conversion, and pricing sliders to see live CAC, payback period, and LTV:CAC updates without mutating the base assumptions.",
    href: "/funnel-lab",
    cta: "Open Funnel Lab",
  },
  {
    step: "03 / 04",
    title: "Navigate Folios & Shortcuts",
    body: "Browse Personas, Channels, Partners, and Roadmap from the top bar, open All Folios for a full directory, or press Ctrl+K anywhere to jump.",
    href: "/folios",
    cta: "Browse All Folios",
  },
  {
    step: "04 / 04",
    title: "Test the Private Referral Tracker",
    body: "Click Admin in the top bar and choose Explore with Demo Admin to log consent-verified leads, update pipeline statuses, and track 10% commission milestones.",
    href: "/login",
    cta: "Open Admin Login",
  },
];

export function LedgerTour({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setIdx(0);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const current = TOUR_STEPS[idx];
  const isLast = idx === TOUR_STEPS.length - 1;

  function goToStepPage() {
    onClose();
    router.push(current.href);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New user walkthrough"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,27,45,0.4)] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-rule bg-surface p-6 shadow-[0_8px_24px_rgba(20,27,45,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted tabular-nums">
              Quick Guide · {current.step}
            </p>
            <h2 className="mt-1 font-serif text-2xl text-ink">{current.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="flex size-11 items-center justify-center rounded-lg border border-rule text-muted hover:border-ink hover:text-ink md:size-9"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="mt-4 text-pretty text-sm leading-relaxed text-muted">
          {current.body}
        </p>

        <div className="mt-4">
          <button
            type="button"
            onClick={goToStepPage}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-ink underline underline-offset-4 hover:text-muted"
          >
            <span>{current.cta}</span>
            <ArrowRight className="size-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-2 font-mono text-xs text-muted hover:text-ink md:min-h-9"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {idx > 0 && (
              <button
                type="button"
                onClick={() => setIdx((i) => i - 1)}
                className="inline-flex h-11 items-center rounded-lg border border-rule px-3 text-sm text-ink hover:bg-surface-2 md:h-9"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onClose() : setIdx((i) => i + 1))}
              className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-bg md:h-9"
            >
              {isLast ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
