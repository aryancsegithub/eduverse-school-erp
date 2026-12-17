import { describe, it, expect, afterAll } from "vitest";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { prisma } from "@/server/db/prisma";

describe("Production Audit: Rate Limiting & DB Health", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("enforces rate limit and throws 429 when exceeded", () => {
    const key = `test-limit-${Date.now()}`;
    enforceRateLimit({ key, limit: 2, windowMs: 10_000 });
    enforceRateLimit({ key, limit: 2, windowMs: 10_000 });
    expect(() => enforceRateLimit({ key, limit: 2, windowMs: 10_000 })).toThrow(
      "Too many requests"
    );
  });

  it("verifies PostgreSQL connectivity for /api/health", async () => {
    const res = await prisma.$queryRaw`SELECT 1 AS ok`;
    expect(Array.isArray(res)).toBe(true);
  });
});
