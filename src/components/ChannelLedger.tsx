"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ChannelMeta } from "@/data/channels";
import { computeFunnel } from "@/model/funnel";
import { computeRevenue } from "@/model/revenue";
import { inr } from "@/lib/format";

type SortKey = "name" | "cac" | "score";

export function ChannelLedger({ channels }: { channels: ChannelMeta[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [asc, setAsc] = useState(false);

  const rows = useMemo(() => {
    const computed = channels.map((c) => {
      const funnel = computeFunnel(c.input);
      const rev = computeRevenue(c.input, funnel.stages);
      return {
        ...c,
        paid: funnel.stages.paid,
        cacInr: rev.cacInr ?? Infinity,
      };
    });

    return computed.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.input.name.localeCompare(b.input.name);
      else if (sortKey === "cac") cmp = a.cacInr - b.cacInr;
      else cmp = a.score - b.score;
      return asc ? cmp : -cmp;
    });
  }, [channels, sortKey, asc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setAsc((v) => !v);
    else {
      setSortKey(key);
      setAsc(key === "name" || key === "cac");
    }
  }

  function SortIcon({ active }: { active: boolean }) {
    if (!active) return null;
    return asc ? (
      <ArrowUp className="inline size-3.5 ml-1" strokeWidth={1.5} />
    ) : (
      <ArrowDown className="inline size-3.5 ml-1" strokeWidth={1.5} />
    );
  }

  return (
    <div className="rounded-xl border border-rule bg-surface p-4 sm:p-6">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-rule font-mono text-xs uppercase tracking-[0.06em] text-muted">
              <th className="py-2.5 pr-4 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort("name")}
                  className="hover:text-ink"
                >
                  Channel <SortIcon active={sortKey === "name"} />
                </button>
              </th>
              <th className="py-2.5 px-3 text-right font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort("cac")}
                  className="hover:text-ink"
                >
                  CAC <SortIcon active={sortKey === "cac"} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-normal">Speed</th>
              <th className="py-2.5 px-3 font-normal">Scale</th>
              <th className="py-2.5 px-3 font-normal">Effort</th>
              <th className="py-2.5 pl-3 text-right font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort("score")}
                  className="hover:text-ink"
                >
                  Score <SortIcon active={sortKey === "score"} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {rows.map((row) => (
              <tr key={row.input.id} className="hover:bg-surface-2">
                <td className="py-3.5 pr-4">
                  <p className="font-medium text-ink">{row.input.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{row.rationale}</p>
                </td>
                <td className="py-3.5 px-3 text-right font-mono text-ink tabular-nums">
                  {Number.isFinite(row.cacInr) ? inr(row.cacInr) : "—"}
                </td>
                <td className="py-3.5 px-3 font-mono text-xs text-ink">
                  {row.speed}
                </td>
                <td className="py-3.5 px-3 font-mono text-xs text-ink">
                  {row.scale}
                </td>
                <td className="py-3.5 px-3 font-mono text-xs text-ink">
                  {row.effort}
                </td>
                <td className="py-3.5 pl-3 text-right">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full bg-ink"
                        style={{ width: `${row.score}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-medium text-ink tabular-nums">
                      {row.score}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
