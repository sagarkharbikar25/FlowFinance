import { AppError } from "@/server/lib/errors";
import { query } from "@/server/lib/db";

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
  name: string;
  org: string;
  segment: string;
  channel_id?: string | null;
  source?: string | null;
  consent: boolean;
  notes?: string | null;
}

export const leadsRepo = {
  async create(row: CreateLeadRow): Promise<LeadRecord> {
    const rows = await query<LeadRecord>(
      `insert into public.leads (name, org, segment, channel_id, source, consent, notes)
       values ($1, $2, $3, $4, $5, $6, $7)
       returning *`,
      [
        row.name,
        row.org,
        row.segment,
        row.channel_id ?? null,
        row.source ?? null,
        row.consent,
        row.notes ?? null,
      ]
    );
    return rows[0];
  },

  async list(opts: {
    status?: LeadStatus;
    page: number;
    limit: number;
  }): Promise<{ items: LeadRecord[]; total: number }> {
    const offset = (opts.page - 1) * opts.limit;

    if (opts.status) {
      const [items, countRows] = await Promise.all([
        query<LeadRecord>(
          `select * from public.leads
           where status = $1
           order by created_at desc
           limit $2 offset $3`,
          [opts.status, opts.limit, offset]
        ),
        query<{ total: string }>(
          `select count(*)::text as total from public.leads where status = $1`,
          [opts.status]
        ),
      ]);
      return { items, total: Number(countRows[0]?.total ?? 0) };
    }

    const [items, countRows] = await Promise.all([
      query<LeadRecord>(
        `select * from public.leads
         order by created_at desc
         limit $1 offset $2`,
        [opts.limit, offset]
      ),
      query<{ total: string }>(`select count(*)::text as total from public.leads`),
    ]);

    return { items, total: Number(countRows[0]?.total ?? 0) };
  },

  async updateById(
    id: string,
    patch: { status?: LeadStatus; notes?: string | null }
  ): Promise<LeadRecord> {
    const sets: string[] = [];
    const params: unknown[] = [];

    if (patch.status !== undefined) {
      params.push(patch.status);
      sets.push(`status = $${params.length}`);
    }
    if (patch.notes !== undefined) {
      params.push(patch.notes);
      sets.push(`notes = $${params.length}`);
    }

    params.push(id);
    const rows = await query<LeadRecord>(
      `update public.leads
       set ${sets.join(", ")}
       where id = $${params.length}
       returning *`,
      params
    );

    if (!rows[0]) {
      throw new AppError(404, "NOT_FOUND", "Lead not found");
    }
    return rows[0];
  },
};
