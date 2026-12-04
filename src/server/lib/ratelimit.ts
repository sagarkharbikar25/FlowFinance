import { AppError } from "./errors";

// ponytail: in-memory sliding window per serverless instance; swap to Upstash Redis if multi-region strictness is needed.
const buckets = new Map<string, number[]>();

export function assertRateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000
): void {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) ?? []).filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    throw new AppError(
      429,
      "RATE_LIMITED",
      "Too many requests. Please wait a moment and try again."
    );
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
}
