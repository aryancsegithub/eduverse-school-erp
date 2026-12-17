import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const createAdmissionSchema = z.object({
  applicantName: z.string().min(2).max(120),
  dob: z.string().min(4),
  gender: z.enum(["Male", "Female", "Other"]),
  guardianName: z.string().min(2).max(120),
  guardianPhone: z.string().min(8).max(20),
  guardianEmail: z.string().email(),
  targetClassId: z.string().min(1),
  previousSchool: z.string().max(150).optional(),
  address: z.string().max(300).optional(),
  notes: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("admissions:read");
    const status = req.nextUrl.searchParams.get("status");
    const search = req.nextUrl.searchParams.get("search")?.trim();

    const applications = await prisma.admissionApplication.findMany({
      where: {
        schoolId: session.schoolId,
        ...(status ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                { applicantName: { contains: search, mode: "insensitive" } },
                { applicationNo: { contains: search, mode: "insensitive" } },
                { guardianEmail: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { targetClass: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("admissions:write");
    const body = await req.json();
    const data = createAdmissionSchema.parse(body);

    const targetClass = await prisma.classLevel.findFirst({
      where: { id: data.targetClassId, schoolId: session.schoolId },
    });
    if (!targetClass) {
      throw new ApiError(404, "CLASS_NOT_FOUND", "Target class not found in school");
    }

    const count = await prisma.admissionApplication.count({
      where: { schoolId: session.schoolId },
    });
    const applicationNo = `ADM-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const application = await prisma.admissionApplication.create({
      data: {
        schoolId: session.schoolId,
        applicationNo,
        applicantName: data.applicantName,
        dob: new Date(data.dob),
        gender: data.gender,
        guardianName: data.guardianName,
        guardianPhone: data.guardianPhone,
        guardianEmail: data.guardianEmail.toLowerCase(),
        targetClassId: data.targetClassId,
        previousSchool: data.previousSchool ?? null,
        address: data.address ?? null,
        notes: data.notes ?? null,
        status: "SUBMITTED",
      },
      include: { targetClass: true },
    });

    await recordAuditLog({
      schoolId: session.schoolId,
      userId: session.userId,
      action: "ADMISSION_CREATED",
      entityType: "AdmissionApplication",
      entityId: application.id,
      metadata: { applicationNo },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
