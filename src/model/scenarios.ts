import {
  computeFunnel,
  type ChannelInput,
  type FunnelLeak,
  type FunnelStages,
  type StageKey,
} from "./funnel";
import { computeRevenue, type RevenueMetrics } from "./revenue";

export interface ScenarioOverrides {
  spendMultiplier?: number;
  visitRateMultiplier?: number;
  signupRateMultiplier?: number;
  activationRateMultiplier?: number;
  paidRateMultiplier?: number;
  firstMonthPriceInr?: number;
}

export interface ChannelScenarioResult {
  input: ChannelInput;
  stages: FunnelStages;
  leaks: FunnelLeak[];
  revenue: RevenueMetrics;
}

export interface ScenarioResult {
  totalSpendInr: number;
  stages: FunnelStages;
  leaks: FunnelLeak[];
  biggestLeak: FunnelLeak | null;
  revenue: RevenueMetrics;
  channels: ChannelScenarioResult[];
}

function clampRate(rate: number): number {
  return Math.min(1, Math.max(0, rate));
}

export function applyOverrides(
  channel: ChannelInput,
  overrides: ScenarioOverrides = {}
): ChannelInput {
  return {
    ...channel,
    spendInr: channel.spendInr * (overrides.spendMultiplier ?? 1),
    visitRate: clampRate(
      channel.visitRate * (overrides.visitRateMultiplier ?? 1)
    ),
    signupRate: clampRate(
      channel.signupRate * (overrides.signupRateMultiplier ?? 1)
    ),
    activationRate: clampRate(
      channel.activationRate * (overrides.activationRateMultiplier ?? 1)
    ),
    paidRate: clampRate(
      channel.paidRate * (overrides.paidRateMultiplier ?? 1)
    ),
    firstMonthPriceInr:
      overrides.firstMonthPriceInr ?? channel.firstMonthPriceInr,
  };
}

export function runScenario(
  baseChannels: readonly ChannelInput[],
  overrides: ScenarioOverrides = {}
): ScenarioResult {
  const channels: ChannelScenarioResult[] = baseChannels.map((base) => {
    const input = applyOverrides(base, overrides);
    const funnel = computeFunnel(input);
    const revenue = computeRevenue(input, funnel.stages);
    return {
      input,
      stages: funnel.stages,
      leaks: funnel.leaks,
      revenue,
    };
  });

  const totalSpendInr = Math.round(
    channels.reduce((sum, c) => sum + c.input.spendInr, 0)
  );

  const stages = channels.reduce<FunnelStages>(
    (acc, c) => ({
      awareness: acc.awareness + c.stages.awareness,
      visit: acc.visit + c.stages.visit,
      signup: acc.signup + c.stages.signup,
      activated: acc.activated + c.stages.activated,
      paid: acc.paid + c.stages.paid,
      retained: acc.retained + c.stages.retained,
    }),
    { awareness: 0, visit: 0, signup: 0, activated: 0, paid: 0, retained: 0 }
  );

  const transitions: Array<[StageKey, StageKey]> = [
    ["awareness", "visit"],
    ["visit", "signup"],
    ["signup", "activated"],
    ["activated", "paid"],
    ["paid", "retained"],
  ];

  const leaks: FunnelLeak[] = transitions.map(([fromStage, toStage]) => {
    const fromCount = stages[fromStage];
    const toCount = stages[toStage];
    const droppedUsers = Math.max(0, fromCount - toCount);
    const dropRate = fromCount > 0 ? droppedUsers / fromCount : 0;
    return { fromStage, toStage, droppedUsers, dropRate };
  });

  const biggestLeak = leaks.reduce<FunnelLeak | null>((best, curr) => {
    if (curr.droppedUsers === 0) return best;
    if (!best || curr.droppedUsers > best.droppedUsers) return curr;
    return best;
  }, null);

  const total90Day = channels.reduce(
    (sum, c) => sum + c.revenue.revenue90DayInr,
    0
  );
  const blendedCac =
    stages.paid > 0 ? Math.round(totalSpendInr / stages.paid) : null;
  const weightedPrice =
    stages.paid > 0
      ? channels.reduce(
          (sum, c) => sum + c.stages.paid * c.input.firstMonthPriceInr,
          0
        ) / stages.paid
      : 0;
  const avgLtv =
    stages.paid > 0
      ? Math.round(
          channels.reduce((sum, c) => sum + c.stages.paid * c.revenue.ltvInr, 0) /
            stages.paid
        )
      : 0;

  const revenue: RevenueMetrics = {
    cacInr: blendedCac,
    revenue90DayInr: total90Day,
    paybackMonths:
      blendedCac !== null && weightedPrice > 0
        ? Number((blendedCac / weightedPrice).toFixed(1))
        : null,
    ltvInr: avgLtv,
    ltvCacRatio:
      blendedCac !== null && blendedCac > 0
        ? Number((avgLtv / blendedCac).toFixed(2))
        : null,
  };

  return {
    totalSpendInr,
    stages,
    leaks,
    biggestLeak,
    revenue,
    channels,
  };
}
