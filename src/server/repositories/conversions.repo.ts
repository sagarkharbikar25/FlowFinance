import { query } from "@/server/lib/db";

export type ConversionStatus = "pending" | "verified" | "rejected";

export interface ConversionRecord {
  id: string;
  created_at: string;
  lead_id: string;
  plan: string;
  first_month_amount_inr: number;
  status: ConversionStatus;
  verified_at: string | null;
  evidence_note: string | null;
  idempotency_key: string;
}

export const conversionsRepo = {
  async findByIdempotencyKey(key: string): Promise<ConversionRecord | null> {
    const rows = await query<ConversionRecord>(
      `select * from public.conversions where idempotency_key = $1 limit 1`,
      [key]
    );
    return rows[0] ?? null;
  },

  async findById(id: string): Promise<ConversionRecord | null> {
    const rows = await query<ConversionRecord>(
      `select * from public.conversions where id = $1 limit 1`,
      [id]
    );
    return rows[0] ?? null;
  },

  async create(row: {
    lead_id: string;
    plan: string;
    first_month_amount_inr: number;
    idempotency_key: string;
  }): Promise<ConversionRecord> {
    const rows = await query<ConversionRecord>(
      `insert into public.conversions (lead_id, plan, first_month_amount_inr, idempotency_key)
       values ($1, $2, $3, $4)
       returning *`,
      [row.lead_id, row.plan, row.first_month_amount_inr, row.idempotency_key]
    );
    return rows[0];
  },

  async updateVerification(
    id: string,
    patch: {
      status: "verified" | "rejected";
      evidence_note: string;
      verified_at: string;
    }
  ): Promise<ConversionRecord> {
    const rows = await query<ConversionRecord>(
      `update public.conversions
       set status = $1, evidence_note = $2, verified_at = $3
       where id = $4
       returning *`,
      [patch.status, patch.evidence_note, patch.verified_at, id]
    );
    return rows[0];
  },

  async listAll(): Promise<ConversionRecord[]> {
    return query<ConversionRecord>(
      `select * from public.conversions order by created_at desc`
    );
  },
};
