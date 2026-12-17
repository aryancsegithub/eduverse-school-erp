import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createStaffSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  roleType: z.enum(["TEACHER", "STAFF"]),
  department: z.string().min(2).max(80).default("Academics"),
  designation: z.string().min(2).max(80).default("Teacher"),
  qualification: z.string().max(120).optional(),
  specialization: z.string().max(120).optional(),
  baseSalary: z.number().int().min(0).default(35000),
});

export async function GET() {
  try {
    const session = await requireTenantSession("staff:read");
    const [teachers, staff] = await Promise.all([
      prisma.teacherProfile.findMany({
        where: { schoolId: session.schoolId },
        include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.staffProfile.findMany({
        where: { schoolId: session.schoolId },
        include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({ teachers, staff });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("staff:write");
    const body = await req.json();
    const data = createStaffSchema.parse(body);
    const email = data.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "EMAIL_EXISTS", "Email already registered");
    }

    const role = await prisma.role.findFirst({
      where: {
        schoolId: session.schoolId,
        code: data.roleType === "TEACHER" ? "TEACHER" : "STAFF",
      },
    });
    if (!role) {
      throw new ApiError(500, "MISSING_ROLE", "Role not configured for school");
    }

    const passwordHash = await hashPassword("Staff@1234");
    const code = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          fullName: data.fullName,
          passwordHash,
          memberships: {
            create: { schoolId: session.schoolId, roleId: role.id },
          },
        },
      });

      if (data.roleType === "TEACHER") {
        await tx.teacherProfile.create({
          data: {
            schoolId: session.schoolId,
            userId: created.id,
            employeeCode: code,
            qualification: data.qualification ?? null,
            specialization: data.specialization ?? null,
          },
        });
      } else {
        await tx.staffProfile.create({
          data: {
            schoolId: session.schoolId,
            userId: created.id,
            employeeCode: code,
            department: data.department,
            designation: data.designation,
            baseSalary: data.baseSalary,
          },
        });
      }

      return created;
    });

    return NextResponse.json({ user: { id: user.id, email: user.email, fullName: user.fullName } }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
