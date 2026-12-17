import { ApiError } from "@/server/errors/api-error";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/**
 * Sliding-window in-memory rate limiter for API endpoints.
 * Ready to swap with Redis INCR/EXPIRE in multi-instance production.
 */
export function enforceRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): void {
  const now = Date.now();
  const existing = buckets.get(params.key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(params.key, { count: 1, resetAt: now + params.windowMs });
    return;
  }

  if (existing.count >= params.limit) {
    throw new ApiError(
      429,
      "RATE_LIMIT_EXCEEDED",
      "Too many requests. Please try again shortly."
    );
  }

  existing.count += 1;
}
