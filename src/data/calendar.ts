export interface ComplianceEvent {
  id: string;
  label: string;
  cadence: string;
  dayOfMonth: number;
  verifyBeforeUse: boolean;
  campaignHook: string;
}

export interface RoadmapMilestone {
  id: string;
  window: "30 Days" | "60 Days" | "90 Days";
  title: string;
  owner: string;
  metricTarget: string;
  complianceAnchor: string;
}

export const COMPLIANCE_DATES: ComplianceEvent[] = [
  {
    id: "cmp-tds",
    label: "TDS Deposit",
    cadence: "7th Monthly",
    dayOfMonth: 7,
    verifyBeforeUse: true,
    campaignHook: "Month-end close checklist for fractional CFOs",
  },
  {
    id: "cmp-gstr1",
    label: "GSTR-1",
    cadence: "11th Monthly",
    dayOfMonth: 11,
    verifyBeforeUse: true,
    campaignHook: "CA invoice reconciliation sprint (launch 6th)",
  },
  {
    id: "cmp-adv-tax",
    label: "Advance Tax",
    cadence: "15th Jun/Sep/Dec/Mar",
    dayOfMonth: 15,
    verifyBeforeUse: true,
    campaignHook: "Quarterly runway & tax reserve clinic",
  },
  {
    id: "cmp-gstr3b",
    label: "GSTR-3B",
    cadence: "20th Monthly",
    dayOfMonth: 20,
    verifyBeforeUse: true,
    campaignHook: "ITC mismatch rescue webinar (launch 16th)",
  },
];

export const ROADMAP_ITEMS: RoadmapMilestone[] = [
  {
    id: "rm-30",
    window: "30 Days",
    title: "CA Beachhead Pilot & Compliance Webinars",
    owner: "Growth Lead",
    metricTarget: "25 activated CA firms · 5 verified paid conversions",
    complianceAnchor: "GSTR-1 (11th) & GSTR-3B (20th)",
  },
  {
    id: "rm-60",
    window: "60 Days",
    title: "Referral Loop & Partner Co-Marketing",
    owner: "Partnerships",
    metricTarget: "7+ verified conversions · CAC < ₹3,200",
    complianceAnchor: "TDS Deposit (7th) & Advance Tax (15th)",
  },
  {
    id: "rm-90",
    window: "90 Days",
    title: "Full Ledger Expansion & Retention Lock-in",
    owner: "Product + Growth",
    metricTarget: "10+ verified conversions · LTV:CAC > 4.0x",
    complianceAnchor: "Full quarterly cycle",
  },
];
