import { describe, expect, it } from "vitest";
import { createLeadSchema } from "./leads.service";
import { verifyConversionSchema } from "./conversions.service";
import { computeStatsSummary } from "./stats.service";
import { assertSafeRedirectUrl } from "./redirect.service";
import { createSessionToken, verifySessionToken } from "@/server/lib/auth";

describe("leads & conversions validation", () => {
  it("rejects lead creation when consent is false", () => {
    const parsed = createLeadSchema.safeParse({
      name: "Test",
      org: "Firm",
      segment: "ca_firm",
      consent: false,
    });
    expect(parsed.success).toBe(false);
  });

  it("requires an evidence_note when verifying a conversion", () => {
    const parsed = verifyConversionSchema.safeParse({
      status: "verified",
      evidence_note: "",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("computeStatsSummary", () => {
  it("computes 10% commission only on verified conversions and tracks 5/7/10 milestones", () => {
    const leads = [
      { status: "new" as const },
      { status: "demo" as const },
      { status: "converted" as const },
    ];
    const conversions = [
      { status: "verified" as const, first_month_amount_inr: 5000 },
      { status: "verified" as const, first_month_amount_inr: 2500 },
      { status: "verified" as const, first_month_amount_inr: 2500 },
      { status: "verified" as const, first_month_amount_inr: 2500 },
      { status: "verified" as const, first_month_amount_inr: 2500 },
      { status: "pending" as const, first_month_amount_inr: 9999 },
    ];

    const summary = computeStatsSummary(leads, conversions);
    expect(summary.total_leads).toBe(3);
    expect(summary.funnel_counts.demo).toBe(1);
    expect(summary.verified_count).toBe(5);
    expect(summary.pending_count).toBe(1);
    // 10% of (5000 + 2500*4 = 15000) = 1500
    expect(summary.commission_inr).toBe(1500);
    expect(summary.milestone_bonus_inr).toBe(4000);
    expect(summary.next_milestone).toEqual({
      threshold: 7,
      bonus_inr: 7000,
      remaining: 2,
    });
  });
});

describe("assertSafeRedirectUrl", () => {
  it("allows valid https URLs and rejects javascript/data protocols", () => {
    expect(assertSafeRedirectUrl("https://flowfinance.in/ref?a=1")).toBe(
      "https://flowfinance.in/ref?a=1"
    );
    expect(() => assertSafeRedirectUrl("javascript:alert(1)")).toThrow();
    expect(() =>
      assertSafeRedirectUrl("data:text/html,<script>alert(1)</script>")
    ).toThrow();
    expect(() => assertSafeRedirectUrl("not-a-url")).toThrow();
  });
});

describe("session token signing", () => {
  it("signs and verifies valid tokens and rejects tampered ones", () => {
    process.env.AUTH_SECRET = "test-secret-key-32-chars-minimum";
    const token = createSessionToken("admin@flowfinance.in");
    expect(verifySessionToken(token)).toEqual({ sub: "admin@flowfinance.in" });
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });
});
