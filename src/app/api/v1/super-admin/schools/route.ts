import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requirePermission } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const createSchoolSchema = z.object({
  name: z.string().min(3).max(150),
  slug: z.string().min(2).max(60),
  code: z.string().min(2).max(20),
  board: z.string().default("CBSE"),
  city: z.string().optional(),
  adminEmail: z.string().email(),
  adminName: z.string().min(2),
});

const patchSchoolSchema = z.object({
  schoolId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED", "TRIAL"]),
});

export async function GET() {
  try {
    await requirePermission("platform:manage");
    const schools = await prisma.school.findMany({
      include: {
        subscriptions: { include: { plan: true }, take: 1 },
        _count: { select: { students: true, memberships: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ schools });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requirePermission("platform:manage");
    const body = await req.json();
    const data = createSchoolSchema.parse(body);

    const existing = await prisma.school.findFirst({
      where: { OR: [{ slug: data.slug }, { code: data.code }] },
    });
    if (existing) {
      throw new ApiError(409, "SCHOOL_EXISTS", "School slug or code already exists");
    }

    const passwordHash = await hashPassword("Principal@1234");
    const school = await prisma.$transaction(async (tx) => {
      const created = await tx.school.create({
        data: {
          name: data.name,
          slug: data.slug.toLowerCase(),
          code: data.code.toUpperCase(),
          board: data.board,
          city: data.city ?? null,
          status: "ACTIVE",
        },
      });

      const role = await tx.role.create({
        data: {
          schoolId: created.id,
          code: "PRINCIPAL",
          name: "Principal",
        },
      });

      const adminUser = await tx.user.create({
        data: {
          email: data.adminEmail.toLowerCase(),
          fullName: data.adminName,
          passwordHash,
          memberships: {
            create: { schoolId: created.id, roleId: role.id },
          },
        },
      });

      return { school: created, adminUser };
    });

    await recordAuditLog({
      schoolId: school.school.id,
      userId: session.userId,
      action: "SCHOOL_REGISTERED",
      entityType: "School",
      entityId: school.school.id,
    });

    return NextResponse.json({ school: school.school }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requirePermission("platform:manage");
    const body = await req.json();
    const { schoolId, status } = patchSchoolSchema.parse(body);

    const school = await prisma.school.update({
      where: { id: schoolId },
      data: { status },
    });

    await recordAuditLog({
      schoolId: school.id,
      userId: session.userId,
      action: "SCHOOL_STATUS_UPDATED",
      entityType: "School",
      entityId: school.id,
      metadata: { status },
    });

    return NextResponse.json({ school });
  } catch (error) {
    return handleApiError(error);
  }
}
