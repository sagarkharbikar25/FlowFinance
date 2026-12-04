"use client";

import { useMemo, useState } from "react";
import { scaleLinear } from "d3-scale";
import { motion } from "motion/react";
import type { FunnelLeak, FunnelStages, StageKey } from "@/model/funnel";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/cn";

const STAGE_ORDER: Array<{ key: StageKey; label: string }> = [
  { key: "awareness", label: "Awareness" },
  { key: "visit", label: "Visit" },
  { key: "signup", label: "Signup" },
  { key: "activated", label: "Activated" },
  { key: "paid", label: "Paid" },
  { key: "retained", label: "Retained" },
];

const STAGE_OPACITIES = [1.0, 0.85, 0.72, 0.58, 0.46, 0.35];

export function FlowMap({
  stages,
  leaks,
  biggestLeak,
  onSelectLeak,
  animateOnMount = true,
}: {
  stages: FunnelStages;
  leaks: FunnelLeak[];
  biggestLeak: FunnelLeak | null;
  onSelectLeak: (leak: FunnelLeak) => void;
  animateOnMount?: boolean;
}) {
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  const width = 760;
  const height = 270;
  const padX = 48;
  const baselineY = 128;
  const maxBandH = 120;

  const layout = useMemo(() => {
    const maxVal = Math.max(1, stages.awareness);
    const heightScale = scaleLinear().domain([0, maxVal]).range([6, maxBandH]);
    const stepX = (width - padX * 2) / (STAGE_ORDER.length - 1);

    const nodes = STAGE_ORDER.map((s, idx) => {
      const count = stages[s.key];
      const h = count === 0 ? 4 : heightScale(count);
      const x = padX + idx * stepX;
      return {
        ...s,
        idx,
        x,
        count,
        h,
        yTop: baselineY - h / 2,
        yBottom: baselineY + h / 2,
        opacity: STAGE_OPACITIES[idx],
      };
    });

    const segments = leaks.map((leak, idx) => {
      const from = nodes[idx];
      const to = nodes[idx + 1];
      const cx = (from.x + to.x) / 2;
      const d = [
        `M ${from.x} ${from.yTop}`,
        `C ${cx} ${from.yTop}, ${cx} ${to.yTop}, ${to.x} ${to.yTop}`,
        `L ${to.x} ${to.yBottom}`,
        `C ${cx} ${to.yBottom}, ${cx} ${from.yBottom}, ${from.x} ${from.yBottom}`,
        "Z",
      ].join(" ");

      const isBiggest =
        biggestLeak?.fromStage === leak.fromStage &&
        biggestLeak?.toStage === leak.toStage;

      // Coral leak wedge falling off from the bottom of the stream
      const dropX = from.x + (to.x - from.x) * 0.48;
      const dropTipY = baselineY + from.h / 2 + (isBiggest ? 54 : 38);

      return {
        leak,
        idx,
        d,
        opacity: from.opacity,
        isBiggest,
        dropX,
        dropStartY: baselineY + (from.h + to.h) / 4,
        dropTipY,
      };
    });

    return { nodes, segments };
  }, [stages, leaks, biggestLeak]);

  return (
    <div className="rounded-xl border border-rule bg-surface p-4 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
          Funnel flow · Click any coral drop for leak diagnostics
        </span>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Funnel flow map from Awareness to Retained"
          className="h-auto w-full min-w-[540px]"
        >
          {/* Baseline ledger rule */}
          <line
            x1={padX}
            y1={baselineY}
            x2={width - padX}
            y2={baselineY}
            stroke="var(--rule)"
            strokeDasharray="3 4"
          />

          {/* River bands */}
          {layout.segments.map((seg) => {
            const dimmed =
              hoveredStage !== null &&
              hoveredStage !== seg.idx &&
              hoveredStage !== seg.idx + 1;
            return (
              <motion.path
                key={`${seg.leak.fromStage}-${seg.leak.toStage}`}
                d={seg.d}
                fill="var(--ink)"
                initial={animateOnMount ? { opacity: 0 } : false}
                animate={{ opacity: dimmed ? 0.25 : seg.opacity }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}

          {/* Leak wedges + clickable drop markers */}
          {layout.segments.map((seg) => {
            if (seg.leak.droppedUsers <= 0) return null;
            const r = seg.isBiggest ? 1.15 : 0.9;
            return (
              <g key={`leak-${seg.leak.fromStage}`}>
                <path
                  d={`M ${seg.dropX - 10} ${seg.dropStartY} Q ${seg.dropX} ${seg.dropStartY + 14} ${seg.dropX} ${seg.dropTipY - 10} L ${seg.dropX + 6} ${seg.dropStartY} Z`}
                  fill="var(--leak)"
                  opacity={0.22}
                />
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect leak from ${seg.leak.fromStage} to ${seg.leak.toStage}: ${formatCount(seg.leak.droppedUsers)} dropped`}
                  onClick={() => onSelectLeak(seg.leak)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectLeak(seg.leak);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                  transform={`translate(${seg.dropX}, ${seg.dropTipY - 8}) scale(${r})`}
                >
                  <circle cx={0} cy={4} r={14} fill="transparent" />
                  <path
                    d="M0 -8C0 -8 6 -1 6 3C6 6.3137 3.3137 9 0 9C-3.3137 9 -6 6.3137 -6 3C-6 -1 0 -8 0 -8Z"
                    fill="var(--leak)"
                  />
                </g>
              </g>
            );
          })}

          {/* Stage columns & labels */}
          {layout.nodes.map((node) => (
            <g
              key={node.key}
              onMouseEnter={() => setHoveredStage(node.idx)}
              onMouseLeave={() => setHoveredStage(null)}
              className="cursor-default"
            >
              <line
                x1={node.x}
                y1={36}
                x2={node.x}
                y2={baselineY - node.h / 2 - 6}
                stroke="var(--rule)"
              />
              <text
                x={node.x}
                y={18}
                textAnchor="middle"
                className="fill-muted font-mono text-[11px] uppercase tracking-[0.06em]"
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y={34}
                textAnchor="middle"
                className={cn(
                  "fill-ink font-mono text-[13px] font-medium tabular-nums"
                )}
              >
                {formatCount(node.count)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Screen-reader accessible table alternative */}
      <table className="sr-only">
        <caption>Funnel stage counts</caption>
        <thead>
          <tr>
            <th>Stage</th>
            <th>Users</th>
          </tr>
        </thead>
        <tbody>
          {layout.nodes.map((n) => (
            <tr key={n.key}>
              <td>{n.label}</td>
              <td>{formatCount(n.count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
