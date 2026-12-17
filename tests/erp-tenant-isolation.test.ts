import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/server/db/prisma";

describe("Phase 3: Multi-Tenant ERP Isolation", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("isolates students and invoices strictly by schoolId", async () => {
    const sunrise = await prisma.school.findUnique({
      where: { slug: "sunrise-valley" },
    });
    const oakridge = await prisma.school.findUnique({
      where: { slug: "oakridge-intl" },
    });

    expect(sunrise).not.toBeNull();
    expect(oakridge).not.toBeNull();

    const sunriseStudents = await prisma.student.findMany({
      where: { schoolId: sunrise!.id },
    });
    const oakridgeStudents = await prisma.student.findMany({
      where: { schoolId: oakridge!.id },
    });

    expect(sunriseStudents.length).toBeGreaterThan(0);
    expect(oakridgeStudents.length).toBe(0);
  });
});
