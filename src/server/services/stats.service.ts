import type { SupabaseClient } from "@supabase/supabase-js";
import {
  conversionsRepo,
  type ConversionRecord,
} from "@/server/repositories/conversions.repo";
import {
  leadsRepo,
  type LeadRecord,
  type LeadStatus,
} from "@/server/repositories/leads.repo";

export const MILESTONE_TIERS = [
  { threshold: 5, bonusInr: 4000 },
  { threshold: 7, bonusInr: 7000 },
  { threshold: 10, bonusInr: 11000 },
] as const;

export interface StatsSummary {
  funnel_counts: Record<LeadStatus, number>;
  total_leads: number;
  verified_count: number;
  pending_count: number;
  commission_inr: number;
  milestone_bonus_inr: number;
  next_milestone: {
    threshold: number;
    bonus_inr: number;
    remaining: number;
  } | null;
}

export function computeStatsSummary(
  leads: Pick<LeadRecord, "status">[],
  conversions: Pick<ConversionRecord, "status" | "first_month_amount_inr">[]
): StatsSummary {
  const funnel_counts: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    demo: 0,
    trial: 0,
    converted: 0,
    lost: 0,
  };

  for (const lead of leads) {
    funnel_counts[lead.status] += 1;
  }

  let verified_count = 0;
  let pending_count = 0;
  let commission_inr = 0;

  for (const conv of conversions) {
    if (conv.status === "verified") {
      verified_count += 1;
      commission_inr += Number(conv.first_month_amount_inr) * 0.1;
    } else if (conv.status === "pending") {
      pending_count += 1;
    }
  }

  commission_inr = Math.round(commission_inr);

  const unlocked = MILESTONE_TIERS.filter(
    (tier) => verified_count >= tier.threshold
  );
  const milestone_bonus_inr =
    unlocked.length > 0 ? unlocked[unlocked.length - 1].bonusInr : 0;

  const nextTier = MILESTONE_TIERS.find(
    (tier) => verified_count < tier.threshold
  );

  return {
    funnel_counts,
    total_leads: leads.length,
    verified_count,
    pending_count,
    commission_inr,
    milestone_bonus_inr,
    next_milestone: nextTier
      ? {
          threshold: nextTier.threshold,
          bonus_inr: nextTier.bonusInr,
          remaining: nextTier.threshold - verified_count,
        }
      : null,
  };
}

export const statsService = {
  async getStats(supabase: SupabaseClient): Promise<StatsSummary> {
    const [{ items: leads }, conversions] = await Promise.all([
      leadsRepo.list(supabase, { page: 1, limit: 1000 }),
      conversionsRepo.listAll(supabase),
    ]);

    return computeStatsSummary(leads, conversions);
  },
};
