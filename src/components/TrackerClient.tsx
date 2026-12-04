"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, RefreshCw } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { LeadRecord, LeadStatus } from "@/server/repositories/leads.repo";
import type { StatsSummary } from "@/server/services/stats.service";
import { formatCount, inr } from "@/lib/format";
import { LeakDropIcon } from "./LeakDropIcon";

const STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "demo",
  "trial",
  "converted",
  "lost",
];

const DEMO_LEADS: LeadRecord[] = [
  {
    id: "demo-1",
    created_at: new Date().toISOString(),
    owner_id: "demo-admin",
    name: "Rohan Mehta, FCA",
    org: "Mehta & Associates CA",
    segment: "ca_firm",
    channel_id: null,
    source: "gst_webinar_dec",
    consent: true,
    status: "converted",
    notes: "Demo entry",
  },
  {
    id: "demo-2",
    created_at: new Date().toISOString(),
    owner_id: "demo-admin",
    name: "Ananya Nair",
    org: "Kaveri D2C Foods",
    segment: "smb",
    channel_id: null,
    source: "ca-gst-dec",
    consent: true,
    status: "demo",
    notes: null,
  },
];

const DEMO_STATS: StatsSummary = {
  funnel_counts: { new: 0, contacted: 0, demo: 1, trial: 0, converted: 1, lost: 0 },
  total_leads: 2,
  verified_count: 1,
  pending_count: 0,
  commission_inr: 500,
  milestone_bonus_inr: 0,
  next_milestone: { threshold: 5, bonus_inr: 4000, remaining: 4 },
};

function hasDemoCookie(): boolean {
  return (
    typeof document !== "undefined" &&
    document.cookie.includes("ledger-demo-session=1")
  );
}

export function TrackerClient() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  // Quick-add lead state
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [segment, setSegment] = useState("ca_firm");
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setDbError(null);

    if (hasDemoCookie()) {
      setDemoMode(true);
      setLeads((prev) => {
        const source = prev.length > 0 ? prev : DEMO_LEADS;
        return statusFilter === "all"
          ? source
          : source.filter((l) => l.status === statusFilter);
      });
      setStats(DEMO_STATS);
      setLoading(false);
      return;
    }

    try {
      const query =
        statusFilter === "all" ? "" : `?status=${encodeURIComponent(statusFilter)}`;
      const [leadsRes, statsRes] = await Promise.all([
        fetch(`/api/leads${query}`),
        fetch("/api/stats"),
      ]);

      if (leadsRes.status === 401 || statsRes.status === 401) {
        router.push("/login");
        return;
      }

      if (!leadsRes.ok || !statsRes.ok) {
        setDbError("Data is waking up, try again in a moment.");
        return;
      }

      const leadsJson = await leadsRes.json();
      const statsJson = await statsRes.json();
      setLeads(leadsJson.data ?? []);
      setStats(statsJson.data ?? null);
    } catch {
      setDbError("Data is waking up, try again in a moment.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateLead(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!consent) {
      setFormError("Explicit consent is required before logging a lead.");
      return;
    }

    if (demoMode) {
      const newLead: LeadRecord = {
        id: `demo-${Date.now()}`,
        created_at: new Date().toISOString(),
        owner_id: "demo-admin",
        name,
        org,
        segment,
        channel_id: null,
        source: "demo_explorer",
        consent: true,
        status: "new",
        notes: null,
      };
      setLeads((prev) => [newLead, ...prev]);
      setStats((prev) =>
        prev
          ? {
              ...prev,
              total_leads: prev.total_leads + 1,
              funnel_counts: {
                ...prev.funnel_counts,
                new: prev.funnel_counts.new + 1,
              },
            }
          : prev
      );
      setName("");
      setOrg("");
      setConsent(false);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, org, segment, consent: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error?.message ?? "Failed to add lead");
        return;
      }
      setName("");
      setOrg("");
      setConsent(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: LeadStatus) {
    if (demoMode) {
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
      );
      return;
    }
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadData();
  }

  async function handleSignOut() {
    document.cookie = "ledger-demo-session=; path=/; max-age=0";
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 07 · Private Referral Tracker
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            Lead &amp; Commission Ledger
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-rule px-3 text-sm text-ink hover:bg-surface-2"
          >
            <RefreshCw className="size-4" strokeWidth={1.5} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-rule px-3 text-sm text-muted hover:border-ink hover:text-ink"
          >
            <LogOut className="size-4" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="rounded-xl border border-rule bg-surface px-4 py-3 font-mono text-xs text-muted">
          Demo preview active — connect Supabase keys in .env.local for live Postgres persistence.
        </div>
      )}

      {dbError && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-leak bg-surface px-4 py-3 text-sm text-leak-text"
        >
          <span className="flex items-center gap-2">
            <LeakDropIcon className="size-4" />
            {dbError}
          </span>
          <button
            type="button"
            onClick={loadData}
            className="font-mono text-xs underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Commission & Milestone Summary */}
      <section className="grid grid-cols-2 gap-4 rounded-xl border border-rule bg-surface p-6 sm:grid-cols-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Total leads
          </p>
          <p className="mt-1 font-serif text-3xl text-ink tabular-nums">
            {stats ? formatCount(stats.total_leads) : "—"}
          </p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Verified conversions
          </p>
          <p className="mt-1 font-serif text-3xl text-ink tabular-nums">
            {stats ? formatCount(stats.verified_count) : "—"}
          </p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            10% Commission
          </p>
          <p className="mt-1 font-serif text-3xl text-ink tabular-nums">
            {stats ? inr(stats.commission_inr) : "—"}
          </p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Next milestone
          </p>
          <p className="mt-1 font-serif text-xl text-ink tabular-nums">
            {stats?.next_milestone
              ? `${stats.next_milestone.remaining} to ${stats.next_milestone.threshold} (${inr(stats.next_milestone.bonus_inr)})`
              : stats
                ? "All tiers unlocked"
                : "—"}
          </p>
        </div>
      </section>

      {/* Add Lead Form */}
      <section className="rounded-xl border border-rule bg-surface p-6">
        <h2 className="font-serif text-xl text-ink">Log Consent-Verified Lead</h2>
        <form
          onSubmit={handleCreateLead}
          className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact name"
            className="h-11 rounded border border-rule bg-bg px-3 text-base text-ink placeholder:text-faint"
          />
          <input
            type="text"
            required
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            placeholder="Firm / Company"
            className="h-11 rounded border border-rule bg-bg px-3 text-base text-ink placeholder:text-faint"
          />
          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="h-11 rounded border border-rule bg-bg px-3 text-sm text-ink"
          >
            <option value="ca_firm">CA Firm (Beachhead)</option>
            <option value="smb">D2C / SMB</option>
            <option value="fractional_cfo">Fractional CFO</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-bg disabled:opacity-60"
          >
            <Plus className="size-4" strokeWidth={1.5} />
            <span>Add lead</span>
          </button>

          <label className="flex items-center gap-2 text-sm text-muted sm:col-span-4">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="size-4 accent-ink"
            />
            <span>Explicit opt-in consent verified before logging</span>
          </label>

          {formError && (
            <p
              aria-live="polite"
              className="flex items-center gap-2 text-sm text-leak-text sm:col-span-4"
            >
              <LeakDropIcon className="size-3.5" />
              {formError}
            </p>
          )}
        </form>
      </section>

      {/* Ruled Leads Table */}
      <section className="rounded-xl border border-rule bg-surface p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl text-ink">Pipeline</h2>
          <div className="flex flex-wrap gap-1.5">
            {(["all", ...STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={
                  statusFilter === s
                    ? "rounded border border-ink bg-ink px-2.5 py-1 font-mono text-xs text-bg"
                    : "rounded border border-rule px-2.5 py-1 font-mono text-xs text-muted hover:text-ink"
                }
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-surface-2" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-surface-2" />
          </div>
        ) : leads.length === 0 ? (
          <p className="py-8 text-center font-mono text-sm text-muted">
            No entries yet. Log your first consent-verified lead above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-rule font-mono text-xs uppercase tracking-[0.06em] text-muted">
                  <th className="py-2.5 pr-4 font-normal">Lead</th>
                  <th className="py-2.5 px-3 font-normal">Organization</th>
                  <th className="py-2.5 px-3 font-normal">Segment</th>
                  <th className="py-2.5 pl-3 text-right font-normal">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface-2">
                    <td className="py-3 pr-4 font-medium text-ink">
                      {lead.name}
                    </td>
                    <td className="py-3 px-3 text-muted">{lead.org}</td>
                    <td className="py-3 px-3 font-mono text-xs text-ink">
                      {lead.segment}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as LeadStatus
                          )
                        }
                        className="rounded border border-rule bg-bg px-2 py-1 font-mono text-xs text-ink"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
