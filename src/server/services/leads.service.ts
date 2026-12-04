import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { leadsRepo, type LeadRecord } from "@/server/repositories/leads.repo";

const leadStatusEnum = z.enum([
  "new",
  "contacted",
  "demo",
  "trial",
  "converted",
  "lost",
]);

export const createLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  org: z.string().trim().min(1, "Organization is required"),
  segment: z.string().trim().min(1, "Segment is required"),
  channel_id: z
    .string()
    .uuid()
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  source: z.string().trim().nullable().optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Explicit consent is required before logging" }),
  }),
  notes: z.string().trim().nullable().optional(),
});

export const listLeadsQuerySchema = z.object({
  status: leadStatusEnum.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateLeadSchema = z
  .object({
    status: leadStatusEnum.optional(),
    notes: z.string().trim().nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
    message: "At least one field (status or notes) must be provided",
  });

export const leadsService = {
  async createLead(
    supabase: SupabaseClient,
    userId: string,
    raw: unknown
  ): Promise<LeadRecord> {
    const input = createLeadSchema.parse(raw);
    return leadsRepo.create(supabase, {
      owner_id: userId,
      name: input.name,
      org: input.org,
      segment: input.segment,
      channel_id: input.channel_id ?? null,
      source: input.source ?? null,
      consent: input.consent,
      notes: input.notes ?? null,
    });
  },

  async listLeads(
    supabase: SupabaseClient,
    rawQuery: Record<string, string | null>
  ): Promise<{ items: LeadRecord[]; total: number; page: number; limit: number }> {
    const query = listLeadsQuerySchema.parse({
      status: rawQuery.status ?? undefined,
      page: rawQuery.page ?? undefined,
      limit: rawQuery.limit ?? undefined,
    });

    const { items, total } = await leadsRepo.list(supabase, query);
    return { items, total, page: query.page, limit: query.limit };
  },

  async updateLead(
    supabase: SupabaseClient,
    id: string,
    raw: unknown
  ): Promise<LeadRecord> {
    const validId = z.string().uuid().parse(id);
    const patch = updateLeadSchema.parse(raw);
    return leadsRepo.updateById(supabase, validId, patch);
  },
};
