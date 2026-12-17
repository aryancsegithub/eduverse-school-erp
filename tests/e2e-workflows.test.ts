import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/server/db/prisma";
import {
  chunkText,
  retrieveCurriculumChunks,
  getGroundedPrincipalContext,
} from "@/server/ai/rag";

describe("Phase 6-10: AI RAG, Grounded Metrics & End-to-End DB Ecosystem", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("chunks and retrieves curriculum documents scoped by schoolId", async () => {
    const chunks = chunkText("Ohm's Law relates voltage V, current I, and resistance R.", 30);
    expect(chunks.length).toBeGreaterThan(1);

    const sunrise = await prisma.school.findUnique({
      where: { slug: "sunrise-valley" },
    });
    expect(sunrise).not.toBeNull();

    const citations = await retrieveCurriculumChunks({
      schoolId: sunrise!.id,
      query: "Ohm's law resistance",
    });
    expect(citations.length).toBeGreaterThan(0);
    expect(citations[0]!.title).toContain("Electricity");
  });

  it("computes grounded Principal metrics directly from PostgreSQL", async () => {
    const sunrise = await prisma.school.findUnique({
      where: { slug: "sunrise-valley" },
    });
    const ctx = await getGroundedPrincipalContext(sunrise!.id);
    expect(ctx).toContain("Active Students:");
    expect(ctx).toContain("Recorded Attendance Rate:");
    expect(ctx).toContain("Outstanding Fee Invoices:");
  });

  it("verifies unified database linkage across ERP, LMS, Finance, and Virtual Labs", async () => {
    const sunrise = await prisma.school.findUnique({
      where: { slug: "sunrise-valley" },
    });
    const [students, assignments, invoices, labs] = await Promise.all([
      prisma.student.count({ where: { schoolId: sunrise!.id } }),
      prisma.assignment.count({ where: { schoolId: sunrise!.id } }),
      prisma.feeInvoice.count({ where: { schoolId: sunrise!.id } }),
      prisma.virtualLabExperiment.count(),
    ]);

    expect(students).toBeGreaterThanOrEqual(2);
    expect(assignments).toBeGreaterThanOrEqual(1);
    expect(invoices).toBeGreaterThanOrEqual(1);
    expect(labs).toBeGreaterThanOrEqual(3);
  });
});
