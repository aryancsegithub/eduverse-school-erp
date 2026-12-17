import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const updateAdmissionSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED", "ENROLLED"]),
  sectionId: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireTenantSession("admissions:write");
    const { id } = await context.params;
    const body = await req.json();
    const data = updateAdmissionSchema.parse(body);

    const existing = await prisma.admissionApplication.findFirst({
      where: { id, schoolId: session.schoolId },
    });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Admission application not found");
    }

    if (data.status === "ENROLLED") {
      if (existing.status === "ENROLLED") {
        throw new ApiError(409, "ALREADY_ENROLLED", "Applicant is already enrolled");
      }

      const result = await prisma.$transaction(async (tx) => {
        const currentAy = await tx.academicYear.findFirst({
          where: { schoolId: session.schoolId, isCurrent: true },
        });
        if (!currentAy) {
          throw new ApiError(400, "NO_ACADEMIC_YEAR", "No active academic year configured");
        }

        const section = data.sectionId
          ? await tx.section.findFirst({
              where: { id: data.sectionId, schoolId: session.schoolId },
            })
          : await tx.section.findFirst({
              where: {
                schoolId: session.schoolId,
                classLevelId: existing.targetClassId,
              },
            });

        if (!section) {
          throw new ApiError(400, "NO_SECTION", "No section available for target class");
        }

        const studentRole = await tx.role.findFirst({
          where: { schoolId: session.schoolId, code: "STUDENT" },
        });
        if (!studentRole) {
          throw new ApiError(500, "MISSING_ROLE", "STUDENT role not configured for school");
        }

        const studentCount = await tx.student.count({
          where: { schoolId: session.schoolId },
        });
        const admissionNo = `STU-${new Date().getFullYear()}-${String(studentCount + 1).padStart(4, "0")}`;
        const studentEmail = `${admissionNo.toLowerCase()}@student.eduverse.local`;

        const user = await tx.user.create({
          data: {
            email: studentEmail,
            fullName: existing.applicantName,
            passwordHash: await hashPassword("Student@1234"),
            memberships: {
              create: {
                schoolId: session.schoolId,
                roleId: studentRole.id,
              },
            },
          },
        });

        const student = await tx.student.create({
          data: {
            schoolId: session.schoolId,
            userId: user.id,
            admissionNo,
            academicYearId: currentAy.id,
            classLevelId: existing.targetClassId,
            sectionId: section.id,
            dob: existing.dob,
            gender: existing.gender,
            address: existing.address,
            emergencyContact: existing.guardianPhone,
          },
        });

        const updatedApp = await tx.admissionApplication.update({
          where: { id: existing.id },
          data: {
            status: "ENROLLED",
            reviewedById: session.userId,
            notes: data.notes ?? existing.notes,
          },
        });

        return { application: updatedApp, student };
      });

      await recordAuditLog({
        schoolId: session.schoolId,
        userId: session.userId,
        action: "ADMISSION_ENROLLED",
        entityType: "Student",
        entityId: result.student.id,
        metadata: { admissionNo: result.student.admissionNo },
      });

      return NextResponse.json(result);
    }

    const application = await prisma.admissionApplication.update({
      where: { id: existing.id },
      data: {
        status: data.status,
        reviewedById: session.userId,
        notes: data.notes ?? existing.notes,
      },
    });

    return NextResponse.json({ application });
  } catch (error) {
    return handleApiError(error);
  }
}
