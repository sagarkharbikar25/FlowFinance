import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FOLIOS = [
  {
    folio: "Folio 01",
    title: "Overview — The Growth Ledger",
    href: "/",
    access: "Public",
    description:
      "Sankey-style Funnel Flow Map, coral leak diagnostics, blended CAC, 90-day revenue, and Assumptions Register.",
  },
  {
    folio: "Folio 02",
    title: "Personas & Segments",
    href: "/personas",
    access: "Public",
    description:
      "Target customer profiles with the mid-size CA & Compliance Firm beachhead marked.",
  },
  {
    folio: "Folio 03",
    title: "Channel Scorecard & Rejected Options",
    href: "/channels",
    access: "Public",
    description:
      "Sortable channel economics ledger plus explicitly rejected channels and rationale.",
  },
  {
    folio: "Folio 04",
    title: "Interactive Funnel Lab",
    href: "/funnel-lab",
    access: "Public",
    description:
      "Live scenario sliders for budget, stage conversion rates, pricing, and runway deltas.",
  },
  {
    folio: "Folio 05",
    title: "Partner Ecosystem Matrix",
    href: "/partners",
    access: "Public",
    description:
      "Partner types evaluated by strategic fit, execution effort, and first action.",
  },
  {
    folio: "Folio 06",
    title: "30 / 60 / 90-Day Roadmap",
    href: "/roadmap",
    access: "Public",
    description:
      "Execution milestones anchored to Indian GST, TDS, and Advance Tax compliance windows.",
  },
  {
    folio: "Folio 07",
    title: "Private Referral Tracker",
    href: "/tracker",
    access: "Admin",
    description:
      "Postgres-backed lead pipeline, consent-enforced logging, 10% commission, and 5/7/10 milestone progress.",
  },
  {
    folio: "Auth",
    title: "Admin & Demo Sign In",
    href: "/login",
    access: "Public",
    description:
      "Single-admin login with one-click Explore with Demo Admin access.",
  },
];

export default function FoliosIndexPage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-rule pb-4">
        <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
          Folio 00 · Navigation Index
        </p>
        <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
          All Ledger Pages
        </h1>
        <p className="mt-2 max-w-[68ch] text-pretty text-sm text-muted">
          Quick directory of every public Growth Model folio and private Referral Tracker route. You can also press{" "}
          <kbd className="rounded border border-rule bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
            Ctrl+K
          </kbd>{" "}
          anywhere to jump.
        </p>
      </div>

      <div className="divide-y divide-rule rounded-xl border border-rule bg-surface">
        {FOLIOS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            className="group flex items-center justify-between gap-4 p-5 transition-colors hover:bg-surface-2"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                  {item.folio}
                </span>
                <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-[11px] text-muted">
                  {item.access}
                </span>
              </div>
              <h2 className="font-serif text-xl text-ink">{item.title}</h2>
              <p className="text-pretty text-sm text-muted">{item.description}</p>
            </div>
            <ArrowRight
              className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
              strokeWidth={1.5}
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
