import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createLeaveSchema = z.object({
  studentId: z.string().optional(),
  fromDate: z.string().min(4),
  toDate: z.string().min(4),
  reason: z.string().min(3).max(500),
});

const updateLeaveSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED"]),
});

export async function GET() {
  try {
    const session = await requireTenantSession("attendance:read");
    const leaves = await prisma.leaveRequest.findMany({
      where: { schoolId: session.schoolId },
      include: {
        applicant: { select: { fullName: true, email: true } },
        student: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ leaves });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("attendance:read");
    const body = await req.json();
    const data = createLeaveSchema.parse(body);

    const leave = await prisma.leaveRequest.create({
      data: {
        schoolId: session.schoolId,
        applicantUserId: session.userId,
        studentId: data.studentId ?? null,
        fromDate: new Date(data.fromDate),
        toDate: new Date(data.toDate),
        reason: data.reason,
      },
    });
    return NextResponse.json({ leave }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireTenantSession("attendance:write");
    const body = await req.json();
    const { id, status } = updateLeaveSchema.parse(body);

    const existing = await prisma.leaveRequest.findFirst({
      where: { id, schoolId: session.schoolId },
    });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Leave request not found");
    }

    const leave = await prisma.leaveRequest.update({
      where: { id },
      data: { status, approvedById: session.userId },
    });
    return NextResponse.json({ leave });
  } catch (error) {
    return handleApiError(error);
  }
}
