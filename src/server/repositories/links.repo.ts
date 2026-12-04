import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/server/lib/errors";

export interface ReferralLinkRecord {
  id: string;
  owner_id: string;
  code: string;
  channel_id: string | null;
  label: string;
  target_url: string;
}

export const linksRepo = {
  async findByCode(
    supabase: SupabaseClient,
    code: string
  ): Promise<ReferralLinkRecord | null> {
    const { data, error } = await supabase
      .from("referral_links")
      .select("id, owner_id, code, channel_id, label, target_url")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }
    return (data as ReferralLinkRecord | null) ?? null;
  },

  async logClick(
    supabase: SupabaseClient,
    row: {
      owner_id: string;
      link_id: string;
      ip_hash: string;
      ua_hash: string;
    }
  ): Promise<void> {
    const { error } = await supabase.from("link_clicks").insert(row);
    if (error) {
      throw new AppError(500, "DB_ERROR", error.message);
    }
  },
};
