"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ASSUMPTIONS } from "@/data/assumptions";
import { CHANNELS } from "@/data/channels";
import { PERSONAS } from "@/data/personas";
import { cn } from "@/lib/cn";

interface CommandItem {
  id: string;
  group: "Pages" | "Personas" | "Channels" | "Assumptions";
  label: string;
  meta: string;
  href: string;
}

const STATIC_ITEMS: CommandItem[] = [
  { id: "pg-overview", group: "Pages", label: "Overview — Flow Map", meta: "Folio 01", href: "/" },
  { id: "pg-personas", group: "Pages", label: "Personas & Segments", meta: "Folio 02", href: "/personas" },
  { id: "pg-channels", group: "Pages", label: "Channels & Rejected", meta: "Folio 03", href: "/channels" },
  { id: "pg-lab", group: "Pages", label: "Funnel Lab", meta: "Folio 04", href: "/funnel-lab" },
  { id: "pg-partners", group: "Pages", label: "Partnerships", meta: "Folio 05", href: "/partners" },
  { id: "pg-roadmap", group: "Pages", label: "30/60/90 Roadmap", meta: "Folio 06", href: "/roadmap" },
  { id: "pg-folios", group: "Pages", label: "All Folios — Navigation Index", meta: "Folio 00", href: "/folios" },
  { id: "pg-tracker", group: "Pages", label: "Referral Tracker (Admin)", meta: "Private", href: "/tracker" },
  ...PERSONAS.map((p) => ({
    id: p.id,
    group: "Personas" as const,
    label: p.segment,
    meta: p.isBeachhead ? "Beachhead" : p.name,
    href: "/personas",
  })),
  ...CHANNELS.map((c) => ({
    id: c.input.id,
    group: "Channels" as const,
    label: c.input.name,
    meta: `Score ${c.score}`,
    href: "/channels",
  })),
  ...ASSUMPTIONS.map((a) => ({
    id: a.id,
    group: "Assumptions" as const,
    label: a.label,
    meta: `${a.value} · ${a.status}`,
    href: "/#assumptions",
  })),
];

export function CommandBar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ITEMS.slice(0, 10);
    return STATIC_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  if (!open) return null;

  function selectItem(item: CommandItem) {
    onClose();
    router.push(item.href);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      selectItem(filtered[activeIndex]);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(20,27,45,0.4)] px-4 pt-[12dvh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-rule bg-surface shadow-[0_8px_24px_rgba(20,27,45,0.12)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
          <Search className="size-4 shrink-0 text-muted" strokeWidth={1.5} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to page, persona, channel, or assumption"
            className="w-full bg-transparent text-base text-ink placeholder:text-faint focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command bar"
            className="flex size-8 items-center justify-center rounded text-muted hover:bg-surface-2 hover:text-ink"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto divide-y divide-rule py-1">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-muted">
              No matching entries
            </li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => selectItem(item)}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                    idx === activeIndex ? "bg-surface-2 text-ink" : "text-ink hover:bg-surface-2/60"
                  )}
                >
                  <div>
                    <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                      {item.group}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {item.meta}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
