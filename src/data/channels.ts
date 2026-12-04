import type { ChannelInput } from "@/model/funnel";

export interface ChannelMeta {
  input: ChannelInput;
  group: "partner" | "community" | "organic" | "outbound" | "referral" | "paid";
  speed: "Fast" | "Medium" | "Slow";
  scale: "High" | "Medium" | "Low";
  effort: "Low" | "Medium" | "High";
  score: number; // 0-100
  rationale: string;
}

export interface RejectedChannel {
  name: string;
  group: string;
  reason: string;
}

export const CHANNELS: ChannelMeta[] = [
  {
    input: {
      id: "ch-ca-partners",
      name: "CA & Tax Firm Partnerships",
      spendInr: 35000,
      costPerReach: 14,
      visitRate: 0.32,
      signupRate: 0.28,
      activationRate: 0.62,
      paidRate: 0.34,
      firstMonthPriceInr: 2499,
      retentionRate: 0.91,
      avgLifetimeMonths: 14,
    },
    group: "partner",
    speed: "Medium",
    scale: "High",
    effort: "Medium",
    score: 88,
    rationale:
      "One CA partner brings 15–60 SMB clients; highest trust during GST filing windows.",
  },
  {
    input: {
      id: "ch-compliance-community",
      name: "Compliance Webinars & Communities",
      spendInr: 20000,
      costPerReach: 8,
      visitRate: 0.24,
      signupRate: 0.22,
      activationRate: 0.54,
      paidRate: 0.22,
      firstMonthPriceInr: 2499,
      retentionRate: 0.91,
      avgLifetimeMonths: 14,
    },
    group: "community",
    speed: "Fast",
    scale: "Medium",
    effort: "Medium",
    score: 81,
    rationale:
      "Timed 5 days before GSTR-1/3B; captures high-intent founders seeking immediate relief.",
  },
  {
    input: {
      id: "ch-consent-outbound",
      name: "Consent-Led CA Outbound",
      spendInr: 15000,
      costPerReach: 10,
      visitRate: 0.28,
      signupRate: 0.18,
      activationRate: 0.58,
      paidRate: 0.25,
      firstMonthPriceInr: 2499,
      retentionRate: 0.91,
      avgLifetimeMonths: 14,
    },
    group: "outbound",
    speed: "Fast",
    scale: "Medium",
    effort: "High",
    score: 74,
    rationale:
      "Personalized, opt-in demos for mid-size firms; strictly logged with consent audit trail.",
  },
  {
    input: {
      id: "ch-referral-loop",
      name: "Official Referral Loop",
      spendInr: 10000,
      costPerReach: 5,
      visitRate: 0.35,
      signupRate: 0.26,
      activationRate: 0.6,
      paidRate: 0.3,
      firstMonthPriceInr: 2499,
      retentionRate: 0.91,
      avgLifetimeMonths: 14,
    },
    group: "referral",
    speed: "Medium",
    scale: "Medium",
    effort: "Low",
    score: 79,
    rationale:
      "Tracks peer recommendations via /r/[code] without spam; compounds post-activation.",
  },
];

export const REJECTED_CHANNELS: RejectedChannel[] = [
  {
    name: "Broad Paid Search / Meta Ads",
    group: "paid",
    reason:
      "High CPC (₹80–₹180/click) for generic finance keywords destroys payback on ₹2,499 ACV.",
  },
  {
    name: "Cold Mass Email / WhatsApp Blasts",
    group: "outbound",
    reason:
      "Explicitly prohibited (spam rule) and erodes trust in a compliance-first finance brand.",
  },
  {
    name: "Campus Ambassador Mass Flyers",
    group: "campus",
    reason:
      "Student audience mismatches B2B/CA beachhead buyer; better reserved only for fintech awareness.",
  },
];
