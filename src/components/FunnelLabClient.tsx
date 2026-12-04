"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import { CHANNELS } from "@/data/channels";
import type { FunnelLeak } from "@/model/funnel";
import { runScenario } from "@/model/scenarios";
import { formatCount, inr } from "@/lib/format";
import { FlowMap } from "./FlowMap";
import { LeakDrawer } from "./LeakDrawer";

interface SliderState {
  spendMultiplier: number;
  visitRateMultiplier: number;
  signupRateMultiplier: number;
  activationRateMultiplier: number;
  paidRateMultiplier: number;
  firstMonthPriceInr: number;
}

const DEFAULT_SLIDERS: SliderState = {
  spendMultiplier: 1,
  visitRateMultiplier: 1,
  signupRateMultiplier: 1,
  activationRateMultiplier: 1,
  paidRateMultiplier: 1,
  firstMonthPriceInr: 2499,
};

function DeltaBadge({ current, base }: { current: number; base: number }) {
  const diff = current - base;
  if (Math.abs(diff) < 0.01) return null;
  const up = diff > 0;
  return (
    <span
      className={
        up
          ? "inline-flex items-center gap-0.5 font-mono text-xs text-ink"
          : "inline-flex items-center gap-0.5 font-mono text-xs text-leak-text"
      }
    >
      {up ? (
        <ArrowUp className="size-3" strokeWidth={1.5} />
      ) : (
        <ArrowDown className="size-3" strokeWidth={1.5} />
      )}
      {up ? "+" : ""}
      {Math.round(diff)}
    </span>
  );
}

export function FunnelLabClient() {
  const [sliders, setSliders] = useState<SliderState>(DEFAULT_SLIDERS);
  const [selectedLeak, setSelectedLeak] = useState<FunnelLeak | null>(null);

  const baseInputs = useMemo(() => CHANNELS.map((c) => c.input), []);
  const baseModel = useMemo(() => runScenario(baseInputs), [baseInputs]);
  const liveModel = useMemo(
    () => runScenario(baseInputs, sliders),
    [baseInputs, sliders]
  );

  const isDirty =
    sliders.spendMultiplier !== DEFAULT_SLIDERS.spendMultiplier ||
    sliders.visitRateMultiplier !== DEFAULT_SLIDERS.visitRateMultiplier ||
    sliders.signupRateMultiplier !== DEFAULT_SLIDERS.signupRateMultiplier ||
    sliders.activationRateMultiplier !==
      DEFAULT_SLIDERS.activationRateMultiplier ||
    sliders.paidRateMultiplier !== DEFAULT_SLIDERS.paidRateMultiplier ||
    sliders.firstMonthPriceInr !== DEFAULT_SLIDERS.firstMonthPriceInr;

  const sliderRows: Array<{
    key: keyof SliderState;
    label: string;
    min: number;
    max: number;
    step: number;
    display: string;
  }> = [
    {
      key: "spendMultiplier",
      label: "Total budget scale",
      min: 0.5,
      max: 2.5,
      step: 0.1,
      display: `${sliders.spendMultiplier.toFixed(1)}× (${inr(liveModel.totalSpendInr)})`,
    },
    {
      key: "visitRateMultiplier",
      label: "Visit rate lift",
      min: 0.6,
      max: 1.5,
      step: 0.05,
      display: `${Math.round(sliders.visitRateMultiplier * 100)}%`,
    },
    {
      key: "signupRateMultiplier",
      label: "Signup rate lift",
      min: 0.6,
      max: 1.5,
      step: 0.05,
      display: `${Math.round(sliders.signupRateMultiplier * 100)}%`,
    },
    {
      key: "activationRateMultiplier",
      label: "Activation lift",
      min: 0.6,
      max: 1.5,
      step: 0.05,
      display: `${Math.round(sliders.activationRateMultiplier * 100)}%`,
    },
    {
      key: "paidRateMultiplier",
      label: "Paid conversion lift",
      min: 0.6,
      max: 1.5,
      step: 0.05,
      display: `${Math.round(sliders.paidRateMultiplier * 100)}%`,
    },
    {
      key: "firstMonthPriceInr",
      label: "First-month price",
      min: 1499,
      max: 6999,
      step: 250,
      display: inr(sliders.firstMonthPriceInr),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 04 · Funnel Lab
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            Interactive Scenario &amp; Runway Lab
          </h1>
        </div>

        <button
          type="button"
          disabled={!isDirty}
          onClick={() => setSliders(DEFAULT_SLIDERS)}
          className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink underline-offset-4 hover:underline disabled:text-faint disabled:no-underline"
        >
          <RotateCcw className="size-4" strokeWidth={1.5} />
          <span>Reset to base</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Ledger slider list */}
        <section className="rounded-xl border border-rule bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Scenario levers
          </p>
          <div className="mt-4 divide-y divide-rule">
            {sliderRows.map((row) => (
              <div key={row.key} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <label htmlFor={row.key} className="font-medium text-ink">
                    {row.label}
                  </label>
                  <span className="font-mono text-xs text-ink tabular-nums">
                    {row.display}
                  </span>
                </div>
                <input
                  id={row.key}
                  type="range"
                  min={row.min}
                  max={row.max}
                  step={row.step}
                  value={sliders[row.key]}
                  onChange={(e) =>
                    setSliders((prev) => ({
                      ...prev,
                      [row.key]: Number(e.target.value),
                    }))
                  }
                  className="mt-2 h-1.5 w-full cursor-pointer accent-ink"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Right: Live Flow Map + Runway readout */}
        <section className="space-y-4 lg:col-span-2">
          <FlowMap
            stages={liveModel.stages}
            leaks={liveModel.leaks}
            biggestLeak={liveModel.biggestLeak}
            onSelectLeak={setSelectedLeak}
            animateOnMount={false}
          />

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-rule bg-surface p-5 sm:grid-cols-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                Paid users
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-2xl text-ink tabular-nums">
                  {formatCount(liveModel.stages.paid)}
                </span>
                <DeltaBadge
                  current={liveModel.stages.paid}
                  base={baseModel.stages.paid}
                />
              </div>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                Blended CAC
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-2xl text-ink tabular-nums">
                  {liveModel.revenue.cacInr !== null
                    ? inr(liveModel.revenue.cacInr)
                    : "—"}
                </span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                Payback
              </p>
              <p className="mt-1 font-serif text-2xl text-ink tabular-nums">
                {liveModel.revenue.paybackMonths !== null
                  ? `${liveModel.revenue.paybackMonths} mo`
                  : "—"}
              </p>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                LTV : CAC
              </p>
              <p className="mt-1 font-serif text-2xl text-ink tabular-nums">
                {liveModel.revenue.ltvCacRatio !== null
                  ? `${liveModel.revenue.ltvCacRatio}×`
                  : "—"}
              </p>
            </div>
          </div>
        </section>
      </div>

      <LeakDrawer leak={selectedLeak} onClose={() => setSelectedLeak(null)} />
    </div>
  );
}
