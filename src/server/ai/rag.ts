import { prisma } from "@/server/db/prisma";

export interface RagCitation {
  documentId: string;
  title: string;
  excerpt: string;
}

export function chunkText(text: string, chunkSize = 600): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const chunks: string[] = [];
  for (let i = 0; i < clean.length; i += chunkSize) {
    chunks.push(clean.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function retrieveCurriculumChunks(params: {
  schoolId: string | null;
  query: string;
  limit?: number;
}): Promise<RagCitation[]> {
  const docs = await prisma.aIDocument.findMany({
    where: {
      OR: [
        ...(params.schoolId ? [{ schoolId: params.schoolId }] : []),
        { schoolId: null },
      ],
      status: "INDEXED",
    },
    include: { chunks: true },
    take: 25,
  });

  const terms = params.query
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length > 2);

  const scored: { score: number; citation: RagCitation }[] = [];

  for (const doc of docs) {
    for (const chunk of doc.chunks) {
      const hay = `${doc.title} ${chunk.content}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (hay.includes(t)) score += 1;
      }
      if (score > 0 || terms.length === 0) {
        scored.push({
          score,
          citation: {
            documentId: doc.id,
            title: doc.title,
            excerpt: chunk.content.slice(0, 260),
          },
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, params.limit ?? 3).map((s) => s.citation);
}

export async function getGroundedPrincipalContext(schoolId: string): Promise<string> {
  const [studentCount, presentCount, totalAttendance, unpaidAgg, pendingAdmissions] =
    await Promise.all([
      prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
      prisma.attendanceRecord.count({ where: { schoolId, status: "PRESENT" } }),
      prisma.attendanceRecord.count({ where: { schoolId } }),
      prisma.feeInvoice.aggregate({
        where: { schoolId, status: { in: ["UNPAID", "PARTIAL", "OVERDUE"] } },
        _sum: { totalAmount: true, paidAmount: true },
        _count: true,
      }),
      prisma.admissionApplication.count({
        where: { schoolId, status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      }),
    ]);

  const attPct =
    totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) : "N/A";
  const outstanding =
    (unpaidAgg._sum.totalAmount ?? 0) - (unpaidAgg._sum.paidAmount ?? 0);

  return [
    `Active Students: ${studentCount}`,
    `Recorded Attendance Rate: ${attPct}% (${presentCount}/${totalAttendance} records)`,
    `Outstanding Fee Invoices: ${unpaidAgg._count} (Total Due: ₹${outstanding.toLocaleString("en-IN")})`,
    `Pending Admissions: ${pendingAdmissions}`,
  ].join("\n");
}

export async function getGroundedParentContext(
  userId: string,
  schoolId: string
): Promise<string> {
  const parent = await prisma.parentProfile.findFirst({
    where: { userId, schoolId },
    include: {
      childrenLinks: {
        include: {
          student: {
            include: {
              user: { select: { fullName: true } },
              classLevel: true,
              section: true,
              feeInvoices: { where: { status: { in: ["UNPAID", "PARTIAL"] } } },
              attendanceRecords: { take: 10, orderBy: { date: "desc" } },
            },
          },
        },
      },
    },
  });

  if (!parent || parent.childrenLinks.length === 0) {
    return "No linked children found for this parent account.";
  }

  return parent.childrenLinks
    .map(({ student }) => {
      const due = student.feeInvoices.reduce(
        (s, i) => s + (i.totalAmount - i.paidAmount),
        0
      );
      const present = student.attendanceRecords.filter((a) => a.status === "PRESENT").length;
      return `Child: ${student.user.fullName} (${student.classLevel.name} - ${student.section.name}) | Recent Attendance: ${present}/${student.attendanceRecords.length} | Fee Dues: ₹${due.toLocaleString("en-IN")}`;
    })
    .join("\n");
}
