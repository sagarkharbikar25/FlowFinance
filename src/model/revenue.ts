import type { ChannelInput, FunnelStages } from "./funnel";

export interface RevenueMetrics {
  cacInr: number | null;
  revenue90DayInr: number;
  paybackMonths: number | null;
  ltvInr: number;
  ltvCacRatio: number | null;
}

export function computeRevenue(
  input: ChannelInput,
  stages: FunnelStages
): RevenueMetrics {
  const paid = stages.paid;
  const price = input.firstMonthPriceInr;
  const r = input.retentionRate;

  const cacInr = paid > 0 ? Math.round(input.spendInr / paid) : null;

  // 90-day (3-month) cohort revenue with monthly retention decay
  const revenue90DayInr = Math.round(
    paid * price * (1 + r + r * r)
  );

  const paybackMonths =
    cacInr !== null && price > 0
      ? Number((cacInr / price).toFixed(1))
      : null;

  const ltvInr = Math.round(price * input.avgLifetimeMonths);

  const ltvCacRatio =
    cacInr !== null && cacInr > 0
      ? Number((ltvInr / cacInr).toFixed(2))
      : null;

  return {
    cacInr,
    revenue90DayInr,
    paybackMonths,
    ltvInr,
    ltvCacRatio,
  };
}
