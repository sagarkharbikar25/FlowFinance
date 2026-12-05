import { query } from "@/server/lib/db";

export interface ReferralLinkRecord {
  id: string;
  code: string;
  channel_id: string | null;
  label: string;
  target_url: string;
}

export const linksRepo = {
  async findByCode(code: string): Promise<ReferralLinkRecord | null> {
    const rows = await query<ReferralLinkRecord>(
      `select id, code, channel_id, label, target_url
       from public.referral_links
       where code = $1
       limit 1`,
      [code]
    );
    return rows[0] ?? null;
  },

  async logClick(row: {
    link_id: string;
    ip_hash: string;
    ua_hash: string;
  }): Promise<void> {
    await query(
      `insert into public.link_clicks (link_id, ip_hash, ua_hash)
       values ($1, $2, $3)`,
      [row.link_id, row.ip_hash, row.ua_hash]
    );
  },
};
