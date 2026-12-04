import { AppShell } from "@/components/AppShell";

const PARTNERS = [
  {
    type: "CAs & Tax Advisory Firms",
    fit: "High",
    effort: "Medium",
    firstAction: "Offer 5-seat partner sandbox + GST reconciliation checklist 5 days before GSTR-1.",
  },
  {
    type: "Accounting & Tally Communities",
    fit: "High",
    effort: "Low",
    firstAction: "Host a 30-min live workflow teardown on avoiding ITC mismatches.",
  },
  {
    type: "SMB Banking & Fintech Marketplaces",
    fit: "Medium",
    effort: "High",
    firstAction: "List FlowFinance as a cashflow ledger integration in B2B app directories.",
  },
  {
    type: "Startup Incubators & Cohorts",
    fit: "Medium",
    effort: "Medium",
    firstAction: "Provide founder runway templates with a 90-day pilot link.",
  },
  {
    type: "Commerce & Finance Campuses",
    fit: "Low",
    effort: "Low",
    firstAction: "Limit to awareness workshops; do not rely on campus flyers for B2B paid conversion.",
  },
];

export default function PartnersPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="border-b border-rule pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 05 · Partnerships
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            Partner Ecosystem Matrix
          </h1>
          <p className="mt-2 max-w-[68ch] text-pretty text-sm text-muted">
            Structured partner evaluation by strategic fit, execution effort, and concrete first action.
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-surface p-4 sm:p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-rule font-mono text-xs uppercase tracking-[0.06em] text-muted">
                  <th className="py-2.5 pr-4 font-normal">Partner type</th>
                  <th className="py-2.5 px-3 font-normal">Fit</th>
                  <th className="py-2.5 px-3 font-normal">Effort</th>
                  <th className="py-2.5 pl-3 font-normal">First action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {PARTNERS.map((p) => (
                  <tr key={p.type} className="hover:bg-surface-2">
                    <td className="py-3.5 pr-4 font-medium text-ink">
                      {p.type}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-ink">
                      {p.fit}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-ink">
                      {p.effort}
                    </td>
                    <td className="py-3.5 pl-3 text-pretty text-muted">
                      {p.firstAction}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
