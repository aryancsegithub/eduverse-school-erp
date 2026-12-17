import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const createStudentSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  dob: z.string().min(4),
  gender: z.enum(["Male", "Female", "Other"]),
  classLevelId: z.string().min(1),
  sectionId: z.string().min(1),
  rollNo: z.string().max(20).optional(),
  bloodGroup: z.string().max(10).optional(),
  address: z.string().max(300).optional(),
  emergencyContact: z.string().max(30).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("students:read");
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? "1"));
    const limit = Math.min(50, Math.max(1, Number(req.nextUrl.searchParams.get("limit") ?? "20")));
    const classLevelId = req.nextUrl.searchParams.get("classLevelId");
    const sectionId = req.nextUrl.searchParams.get("sectionId");
    const search = req.nextUrl.searchParams.get("search")?.trim();

    const where = {
      schoolId: session.schoolId,
      ...(classLevelId ? { classLevelId } : {}),
      ...(sectionId ? { sectionId } : {}),
      ...(search
        ? {
            OR: [
              { admissionNo: { contains: search, mode: "insensitive" as const } },
              {
                user: {
                  fullName: { contains: search, mode: "insensitive" as const },
                },
              },
            ],
          }
        : {}),
    };

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          user: { select: { id: true, fullName: true, email: true, phone: true } },
          classLevel: true,
          section: true,
          academicYear: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.student.count({ where }),
    ]);

    return NextResponse.json({
      students,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("students:write");
    const body = await req.json();
    const data = createStudentSchema.parse(body);
    const email = data.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ApiError(409, "DUPLICATE_EMAIL", "A user with this email already exists");
    }

    // Duplicate student detection by fullName + dob within same school
    const dobDate = new Date(data.dob);
    const possibleDuplicate = await prisma.student.findFirst({
      where: {
        schoolId: session.schoolId,
        dob: dobDate,
        user: { fullName: { equals: data.fullName.trim(), mode: "insensitive" } },
      },
    });
    if (possibleDuplicate) {
      throw new ApiError(
        409,
        "DUPLICATE_STUDENT",
        `Possible duplicate student detected (Admission No: ${possibleDuplicate.admissionNo})`
      );
    }

    const student = await prisma.$transaction(async (tx) => {
      const ay = await tx.academicYear.findFirst({
        where: { schoolId: session.schoolId, isCurrent: true },
      });
      if (!ay) {
        throw new ApiError(400, "NO_ACADEMIC_YEAR", "No active academic year found");
      }

      const studentRole = await tx.role.findFirst({
        where: { schoolId: session.schoolId, code: "STUDENT" },
      });
      if (!studentRole) {
        throw new ApiError(500, "MISSING_ROLE", "STUDENT role not configured");
      }

      const count = await tx.student.count({
        where: { schoolId: session.schoolId },
      });
      const admissionNo = `STU-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

      const user = await tx.user.create({
        data: {
          email,
          fullName: data.fullName.trim(),
          passwordHash: await hashPassword("Student@1234"),
          memberships: {
            create: {
              schoolId: session.schoolId,
              roleId: studentRole.id,
            },
          },
        },
      });

      return tx.student.create({
        data: {
          schoolId: session.schoolId,
          userId: user.id,
          admissionNo,
          rollNo: data.rollNo ?? null,
          academicYearId: ay.id,
          classLevelId: data.classLevelId,
          sectionId: data.sectionId,
          dob: dobDate,
          gender: data.gender,
          bloodGroup: data.bloodGroup ?? null,
          address: data.address ?? null,
          emergencyContact: data.emergencyContact ?? null,
        },
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          classLevel: true,
          section: true,
        },
      });
    });

    await recordAuditLog({
      schoolId: session.schoolId,
      userId: session.userId,
      action: "STUDENT_CREATED",
      entityType: "Student",
      entityId: student.id,
      metadata: { admissionNo: student.admissionNo },
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
