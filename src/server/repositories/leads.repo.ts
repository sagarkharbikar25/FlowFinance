import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/server/lib/errors";

export type LeadStatus =
  | "new"
  | "contacted"
  | "demo"
  | "trial"
  | "converted"
  | "lost";

export interface LeadRecord {
  id: string;
  created_at: string;
  owner_id: string;
  name: string;
  org: string;
  segment: string;
  channel_id: string | null;
  source: string | null;
  consent: boolean;
  status: LeadStatus;
  notes: string | null;
}

export interface CreateLeadRow {
  owner_id: string;
  name: string;
  org: string;
  segment: string;
  channel_id?: string | null;
  source?: string | null;
  consent: boolean;
  notes?: string | null;
}

export const leadsRepo = {
  async create(
    supabase: SupabaseClient,
    row: CreateLeadRow
  ): Promise<LeadRecord> {
    const { data, error } = await supabase
      .from("leads")
      .insert(row)
      .select("*")
      .single();

    if (error) {
      throw new AppError(400, "DB_ERROR", error.message);
    }
    return data as LeadRecord;
  },

  async list(
    supabase: SupabaseClient,
    opts: { status?: LeadStatus; page: number; limit: number }
  ): Promise<{ items: LeadRecord[]; total: number }> {
    const from = (opts.page - 1) * opts.limit;
    const to = from + opts.limit - 1;

    let query = supabase
      .from("leads")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (opts.status) {
      query = query.eq("status", opts.status);
    }

    const { data, error, count } = await query;
    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }

    return { items: (data ?? []) as LeadRecord[], total: count ?? 0 };
  },

  async updateById(
    supabase: SupabaseClient,
    id: string,
    patch: { status?: LeadStatus; notes?: string | null }
  ): Promise<LeadRecord> {
    const { data, error } = await supabase
      .from("leads")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new AppError(400, "DB_ERROR", error.message);
    }
    if (!data) {
      throw new AppError(404, "NOT_FOUND", "Lead not found");
    }
    return data as LeadRecord;
  },
};
