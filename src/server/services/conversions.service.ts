import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { AppError } from "@/server/lib/errors";
import {
  conversionsRepo,
  type ConversionRecord,
} from "@/server/repositories/conversions.repo";

export const createConversionSchema = z.object({
  lead_id: z.string().uuid(),
  plan: z.string().trim().min(1, "Plan is required"),
  first_month_amount_inr: z.number().finite().min(0),
  idempotency_key: z.string().trim().min(1, "idempotency_key is required"),
});

export const verifyConversionSchema = z.object({
  status: z.enum(["verified", "rejected"]),
  evidence_note: z
    .string()
    .trim()
    .min(3, "Evidence note is required for verification"),
});

export const conversionsService = {
  async createConversion(
    supabase: SupabaseClient,
    userId: string,
    raw: unknown
  ): Promise<{ record: ConversionRecord; created: boolean }> {
    const input = createConversionSchema.parse(raw);

    const existing = await conversionsRepo.findByIdempotencyKey(
      supabase,
      input.idempotency_key
    );
    if (existing) {
      return { record: existing, created: false };
    }

    const record = await conversionsRepo.create(supabase, {
      owner_id: userId,
      lead_id: input.lead_id,
      plan: input.plan,
      first_month_amount_inr: input.first_month_amount_inr,
      idempotency_key: input.idempotency_key,
    });

    return { record, created: true };
  },

  async verifyConversion(
    supabase: SupabaseClient,
    id: string,
    raw: unknown
  ): Promise<ConversionRecord> {
    const validId = z.string().uuid().parse(id);
    const input = verifyConversionSchema.parse(raw);

    const existing = await conversionsRepo.findById(supabase, validId);
    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Conversion not found");
    }

    if (existing.status === input.status) {
      return existing;
    }

    if (existing.status !== "pending") {
      throw new AppError(
        409,
        "CONFLICT",
        `Conversion already finalized as ${existing.status}`
      );
    }

    return conversionsRepo.updateVerification(supabase, validId, {
      status: input.status,
      evidence_note: input.evidence_note,
      verified_at: new Date().toISOString(),
    });
  },
};
