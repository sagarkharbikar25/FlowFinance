export interface AssumptionItem {
  id: string;
  label: string;
  value: string;
  status: "sourced" | "assumption";
  source: string;
  note: string;
}

export const ASSUMPTIONS: AssumptionItem[] = [
  {
    id: "asm-price",
    label: "Blended first-month subscription",
    value: "₹2,499",
    status: "assumption",
    source: "Internal pricing tier model (Growth plan)",
    note: "Assumes beachhead CA & SMB mix skews toward Growth monthly tier.",
  },
  {
    id: "asm-lifetime",
    label: "Average customer lifetime",
    value: "14 months",
    status: "assumption",
    source: "SaaS SMB benchmark (7% monthly churn)",
    note: "Compliance-tied workflows have higher stickiness around GST cycles.",
  },
  {
    id: "asm-retention",
    label: "Monthly logo retention",
    value: "91.0%",
    status: "assumption",
    source: "B2B fintech workflow benchmark",
    note: "Used for 90-day cohort revenue decay calculation.",
  },
  {
    id: "asm-commission",
    label: "Referral commission rate",
    value: "10%",
    status: "sourced",
    source: "FlowFinance Level 2 Referral Program Rules",
    note: "10% of verified first-month INR revenue, plus 5/7/10 milestone bonuses.",
  },
  {
    id: "asm-gst-dates",
    label: "GST & Advance Tax dates",
    value: "11th / 20th / 15th Qtr",
    status: "sourced",
    source: "CBIC / Income Tax India calendar (verify before campaign launch)",
    note: "Anchor webinars and CA outreach 5 days prior to GSTR-1 and GSTR-3B.",
  },
];
