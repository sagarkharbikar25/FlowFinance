export type StageKey =
  | "awareness"
  | "visit"
  | "signup"
  | "activated"
  | "paid"
  | "retained";

export interface ChannelInput {
  id: string;
  name: string;
  spendInr: number;
  costPerReach: number;
  visitRate: number;
  signupRate: number;
  activationRate: number;
  paidRate: number;
  firstMonthPriceInr: number;
  retentionRate: number;
  avgLifetimeMonths: number;
}

export interface FunnelStages {
  awareness: number;
  visit: number;
  signup: number;
  activated: number;
  paid: number;
  retained: number;
}

export interface FunnelLeak {
  fromStage: StageKey;
  toStage: StageKey;
  droppedUsers: number;
  dropRate: number;
}

export interface FunnelResult {
  stages: FunnelStages;
  leaks: FunnelLeak[];
  biggestLeak: FunnelLeak | null;
}

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number`);
  }
}

function assertRate(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new RangeError(`${name} must be between 0 and 1`);
  }
}

export function validateChannelInput(input: ChannelInput): void {
  assertNonNegative("spendInr", input.spendInr);
  assertNonNegative("costPerReach", input.costPerReach);
  assertNonNegative("firstMonthPriceInr", input.firstMonthPriceInr);
  assertNonNegative("avgLifetimeMonths", input.avgLifetimeMonths);

  if (input.spendInr > 0 && input.costPerReach === 0) {
    throw new RangeError("costPerReach must be > 0 when spendInr > 0");
  }

  assertRate("visitRate", input.visitRate);
  assertRate("signupRate", input.signupRate);
  assertRate("activationRate", input.activationRate);
  assertRate("paidRate", input.paidRate);
  assertRate("retentionRate", input.retentionRate);
}

export function computeFunnel(input: ChannelInput): FunnelResult {
  validateChannelInput(input);

  const awareness =
    input.spendInr === 0 ? 0 : Math.round(input.spendInr / input.costPerReach);
  const visit = Math.round(awareness * input.visitRate);
  const signup = Math.round(visit * input.signupRate);
  const activated = Math.round(signup * input.activationRate);
  const paid = Math.round(activated * input.paidRate);
  const retained = Math.round(paid * input.retentionRate);

  const stages: FunnelStages = {
    awareness,
    visit,
    signup,
    activated,
    paid,
    retained,
  };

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

  return { stages, leaks, biggestLeak };
}
