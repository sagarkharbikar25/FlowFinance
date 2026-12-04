import { describe, expect, it } from "vitest";
import { computeFunnel, type ChannelInput } from "./funnel";
import { computeRevenue } from "./revenue";
import { runScenario } from "./scenarios";

const baseChannel: ChannelInput = {
  id: "test-ch",
  name: "Test Channel",
  spendInr: 10000,
  costPerReach: 10,
  visitRate: 0.5,
  signupRate: 0.4,
  activationRate: 0.5,
  paidRate: 0.25,
  firstMonthPriceInr: 2000,
  retentionRate: 0.8,
  avgLifetimeMonths: 10,
};

describe("computeFunnel & computeRevenue", () => {
  it("computes stages, leaks, and revenue for a normal channel", () => {
    const funnel = computeFunnel(baseChannel);
    expect(funnel.stages).toEqual({
      awareness: 1000,
      visit: 500,
      signup: 200,
      activated: 100,
      paid: 25,
      retained: 20,
    });
    expect(funnel.biggestLeak?.fromStage).toBe("awareness");
    expect(funnel.biggestLeak?.droppedUsers).toBe(500);

    const rev = computeRevenue(baseChannel, funnel.stages);
    expect(rev.cacInr).toBe(400);
    // 25 * 2000 * (1 + 0.8 + 0.64) = 122000
    expect(rev.revenue90DayInr).toBe(122000);
    expect(rev.paybackMonths).toBe(0.2);
    expect(rev.ltvInr).toBe(20000);
    expect(rev.ltvCacRatio).toBe(50);
  });

  it("handles zero spend cleanly with null CAC/payback/ratio", () => {
    const zeroSpend: ChannelInput = { ...baseChannel, spendInr: 0 };
    const funnel = computeFunnel(zeroSpend);
    expect(funnel.stages).toEqual({
      awareness: 0,
      visit: 0,
      signup: 0,
      activated: 0,
      paid: 0,
      retained: 0,
    });
    expect(funnel.biggestLeak).toBeNull();

    const rev = computeRevenue(zeroSpend, funnel.stages);
    expect(rev.cacInr).toBeNull();
    expect(rev.revenue90DayInr).toBe(0);
    expect(rev.paybackMonths).toBeNull();
    expect(rev.ltvCacRatio).toBeNull();
  });

  it("handles 100% conversion across all stages with zero leaks", () => {
    const perfect: ChannelInput = {
      ...baseChannel,
      visitRate: 1,
      signupRate: 1,
      activationRate: 1,
      paidRate: 1,
      retentionRate: 1,
    };
    const funnel = computeFunnel(perfect);
    expect(funnel.stages.retained).toBe(1000);
    expect(funnel.biggestLeak).toBeNull();
    expect(funnel.leaks.every((l) => l.droppedUsers === 0)).toBe(true);
  });

  it("handles a 0% mid-funnel stage without NaN or division by zero", () => {
    const zeroActivation: ChannelInput = {
      ...baseChannel,
      activationRate: 0,
    };
    const funnel = computeFunnel(zeroActivation);
    expect(funnel.stages.activated).toBe(0);
    expect(funnel.stages.paid).toBe(0);
    expect(funnel.stages.retained).toBe(0);

    const rev = computeRevenue(zeroActivation, funnel.stages);
    expect(rev.cacInr).toBeNull();
    expect(rev.revenue90DayInr).toBe(0);
  });

  it("rounds fractional stage counts to nearest integer", () => {
    const fractional: ChannelInput = {
      ...baseChannel,
      spendInr: 105,
      costPerReach: 10, // 10.5 -> 11
      visitRate: 0.33, // 11 * 0.33 = 3.63 -> 4
    };
    const funnel = computeFunnel(fractional);
    expect(funnel.stages.awareness).toBe(11);
    expect(funnel.stages.visit).toBe(4);
  });

  it("rejects negative inputs, out-of-range rates, and zero costPerReach with positive spend", () => {
    expect(() =>
      computeFunnel({ ...baseChannel, spendInr: -1 })
    ).toThrow(RangeError);
    expect(() =>
      computeFunnel({ ...baseChannel, visitRate: 1.2 })
    ).toThrow(RangeError);
    expect(() =>
      computeFunnel({ ...baseChannel, paidRate: -0.1 })
    ).toThrow(RangeError);
    expect(() =>
      computeFunnel({ ...baseChannel, costPerReach: 0 })
    ).toThrow(RangeError);
  });
});

describe("runScenario", () => {
  it("applies overrides without mutating base channel inputs", () => {
    const snapshot = structuredClone(baseChannel);
    const result = runScenario([baseChannel], {
      spendMultiplier: 2,
      visitRateMultiplier: 1.5, // 0.5 * 1.5 = 0.75
    });

    expect(baseChannel).toEqual(snapshot);
    expect(result.totalSpendInr).toBe(20000);
    expect(result.stages.awareness).toBe(2000);
    expect(result.stages.visit).toBe(1500);
  });
});
