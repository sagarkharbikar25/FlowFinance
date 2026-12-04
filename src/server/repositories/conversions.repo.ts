import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/server/lib/errors";

export type ConversionStatus = "pending" | "verified" | "rejected";

export interface ConversionRecord {
  id: string;
  created_at: string;
  owner_id: string;
  lead_id: string;
  plan: string;
  first_month_amount_inr: number;
  status: ConversionStatus;
  verified_at: string | null;
  evidence_note: string | null;
  idempotency_key: string;
}

export const conversionsRepo = {
  async findByIdempotencyKey(
    supabase: SupabaseClient,
    key: string
  ): Promise<ConversionRecord | null> {
    const { data, error } = await supabase
      .from("conversions")
      .select("*")
      .eq("idempotency_key", key)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }
    return (data as ConversionRecord | null) ?? null;
  },

  async findById(
    supabase: SupabaseClient,
    id: string
  ): Promise<ConversionRecord | null> {
    const { data, error } = await supabase
      .from("conversions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }
    return (data as ConversionRecord | null) ?? null;
  },

  async create(
    supabase: SupabaseClient,
    row: {
      owner_id: string;
      lead_id: string;
      plan: string;
      first_month_amount_inr: number;
      idempotency_key: string;
    }
  ): Promise<ConversionRecord> {
    const { data, error } = await supabase
      .from("conversions")
      .insert(row)
      .select("*")
      .single();

    if (error) {
      throw new AppError(400, "DB_ERROR", error.message);
    }
    return data as ConversionRecord;
  },

  async updateVerification(
    supabase: SupabaseClient,
    id: string,
    patch: {
      status: "verified" | "rejected";
      evidence_note: string;
      verified_at: string;
    }
  ): Promise<ConversionRecord> {
    const { data, error } = await supabase
      .from("conversions")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new AppError(400, "DB_ERROR", error.message);
    }
    return data as ConversionRecord;
  },

  async listAll(supabase: SupabaseClient): Promise<ConversionRecord[]> {
    const { data, error } = await supabase
      .from("conversions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }
    return (data ?? []) as ConversionRecord[];
  },
};
