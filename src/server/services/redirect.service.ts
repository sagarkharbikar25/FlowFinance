import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/server/lib/errors";
import { linksRepo } from "@/server/repositories/links.repo";

function hashValue(raw: string): string {
  const salt = process.env.IP_HASH_SALT ?? "flowfinance-default-salt";
  return createHash("sha256").update(`${salt}:${raw}`).digest("hex");
}

export function assertSafeRedirectUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AppError(400, "INVALID_TARGET", "Invalid referral target URL");
  }

  const allowedProtocols =
    process.env.NODE_ENV === "production" ? ["https:"] : ["https:", "http:"];

  if (!allowedProtocols.includes(parsed.protocol)) {
    throw new AppError(
      400,
      "UNSAFE_REDIRECT",
      "Unsafe redirect protocol rejected"
    );
  }

  return parsed.toString();
}

export const redirectService = {
  async resolveAndLogClick(
    serviceClient: SupabaseClient,
    code: string,
    meta: { ip: string; userAgent: string }
  ): Promise<string> {
    const cleanCode = code.trim();
    if (!cleanCode) {
      throw new AppError(400, "VALIDATION_ERROR", "Referral code is required");
    }

    const link = await linksRepo.findByCode(serviceClient, cleanCode);
    if (!link) {
      throw new AppError(404, "NOT_FOUND", "Referral link not found");
    }

    const safeTarget = assertSafeRedirectUrl(link.target_url);

    await linksRepo.logClick(serviceClient, {
      owner_id: link.owner_id,
      link_id: link.id,
      ip_hash: hashValue(meta.ip),
      ua_hash: hashValue(meta.userAgent),
    });

    return safeTarget;
  },
};
