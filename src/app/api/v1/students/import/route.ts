import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const importSchema = z.object({
  classLevelId: z.string().min(1),
  sectionId: z.string().min(1),
  rows: z
    .array(
      z.object({
        fullName: z.string().min(2),
        email: z.string().email(),
        dob: z.string().min(4),
        gender: z.string().default("Other"),
        rollNo: z.string().optional(),
      })
    )
    .min(1)
    .max(200),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("students:write");
    const body = await req.json();
    const { classLevelId, sectionId, rows } = importSchema.parse(body);

    const ay = await prisma.academicYear.findFirst({
      where: { schoolId: session.schoolId, isCurrent: true },
    });
    const studentRole = await prisma.role.findFirst({
      where: { schoolId: session.schoolId, code: "STUDENT" },
    });
    if (!ay || !studentRole) {
      throw new ApiError(400, "CONFIG_MISSING", "Academic year or STUDENT role missing");
    }

    const defaultHash = await hashPassword("Student@1234");
    const imported: string[] = [];
    const skipped: { email: string; reason: string }[] = [];

    let currentCount = await prisma.student.count({
      where: { schoolId: session.schoolId },
    });

    for (const row of rows) {
      const email = row.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        skipped.push({ email, reason: "Email already exists" });
        continue;
      }

      currentCount += 1;
      const admissionNo = `STU-${new Date().getFullYear()}-${String(currentCount).padStart(4, "0")}`;

      await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email,
            fullName: row.fullName.trim(),
            passwordHash: defaultHash,
            memberships: {
              create: {
                schoolId: session.schoolId,
                roleId: studentRole.id,
              },
            },
          },
        });
        await tx.student.create({
          data: {
            schoolId: session.schoolId,
            userId: user.id,
            admissionNo,
            rollNo: row.rollNo ?? null,
            academicYearId: ay.id,
            classLevelId,
            sectionId,
            dob: new Date(row.dob),
            gender: row.gender,
          },
        });
      });

      imported.push(admissionNo);
    }

    await recordAuditLog({
      schoolId: session.schoolId,
      userId: session.userId,
      action: "STUDENTS_BULK_IMPORT",
      entityType: "Student",
      metadata: { importedCount: imported.length, skippedCount: skipped.length },
    });

    return NextResponse.json({
      importedCount: imported.length,
      skippedCount: skipped.length,
      imported,
      skipped,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
