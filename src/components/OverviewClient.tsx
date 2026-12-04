"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FunnelLeak } from "@/model/funnel";
import type { ScenarioResult } from "@/model/scenarios";
import { ASSUMPTIONS } from "@/data/assumptions";
import { formatCount, formatRate, inr } from "@/lib/format";
import { FlowMap } from "./FlowMap";
import { LeakDrawer } from "./LeakDrawer";
import { LeakDropIcon } from "./LeakDropIcon";

export function OverviewClient({ model }: { model: ScenarioResult }) {
  const [selectedLeak, setSelectedLeak] = useState<FunnelLeak | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 01 · Overview
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            The Growth Ledger
          </h1>
        </div>
        <Link
          href="/funnel-lab"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-bg transition-transform active:scale-[0.98]"
        >
          <span>Open Funnel Lab</span>
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Hero: 2/3 Flow Map + 1/3 Key Numerals */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FlowMap
            stages={model.stages}
            leaks={model.leaks}
            biggestLeak={model.biggestLeak}
            onSelectLeak={setSelectedLeak}
          />

          {model.biggestLeak && (
            <button
              type="button"
              onClick={() => setSelectedLeak(model.biggestLeak)}
              className="mt-3 flex w-full items-center justify-between rounded-lg border border-rule bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-2"
            >
              <span className="flex items-center gap-2.5 text-sm text-ink">
                <LeakDropIcon className="size-4" />
                <span>
                  Biggest leak:{" "}
                  <strong className="font-medium capitalize">
                    {model.biggestLeak.fromStage} → {model.biggestLeak.toStage}
                  </strong>{" "}
                  ({formatCount(model.biggestLeak.droppedUsers)} users ·{" "}
                  {formatRate(model.biggestLeak.dropRate * 100)})
                </span>
              </span>
              <span className="font-mono text-xs text-leak-text">
                Inspect fix →
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-col justify-between divide-y divide-rule rounded-xl border border-rule bg-surface p-6">
          <div className="pb-5">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Paid users (90-day cohort)
            </p>
            <p className="mt-2 font-serif text-4xl text-ink tabular-nums">
              {formatCount(model.stages.paid)}
            </p>
          </div>
          <div className="py-5">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Blended CAC
            </p>
            <p className="mt-2 font-serif text-4xl text-ink tabular-nums">
              {model.revenue.cacInr !== null ? inr(model.revenue.cacInr) : "—"}
            </p>
          </div>
          <div className="pt-5">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              90-day revenue
            </p>
            <p className="mt-2 font-serif text-4xl text-ink tabular-nums">
              {inr(model.revenue.revenue90DayInr)}
            </p>
          </div>
        </div>
      </section>

      {/* Assumption Register */}
      <section id="assumptions" className="rounded-xl border border-rule bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
              Audit trail
            </p>
            <h2 className="mt-1 font-serif text-xl text-ink">
              Assumptions Register
            </h2>
          </div>
          <span className="font-mono text-xs text-muted tabular-nums">
            {ASSUMPTIONS.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule font-mono text-xs uppercase tracking-[0.06em] text-muted">
                <th className="py-2.5 pr-4 font-normal">Metric</th>
                <th className="py-2.5 pr-4 font-normal">Value</th>
                <th className="py-2.5 pr-4 font-normal">Status</th>
                <th className="py-2.5 font-normal">Source / Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {ASSUMPTIONS.map((item) => (
                <tr key={item.id} className="hover:bg-surface-2/60">
                  <td className="py-3 pr-4 font-medium text-ink">
                    {item.label}
                  </td>
                  <td className="py-3 pr-4 font-mono text-ink tabular-nums">
                    {item.value}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-1.5 rounded border border-rule px-2 py-0.5 font-mono text-xs text-ink">
                      <span
                        className={
                          item.status === "sourced"
                            ? "size-1.5 rounded-full bg-ink"
                            : "size-1.5 rounded-full bg-leak"
                        }
                        aria-hidden="true"
                      />
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 text-muted">
                    <span className="text-ink">{item.source}</span> — {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <LeakDrawer leak={selectedLeak} onClose={() => setSelectedLeak(null)} />
    </div>
  );
}
