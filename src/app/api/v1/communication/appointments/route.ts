import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const bookPtmSchema = z.object({
  teacherId: z.string().min(1),
  studentId: z.string().min(1),
  scheduledAt: z.string().min(4),
  notes: z.string().max(400).optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("communication:read");
    const appointments = await prisma.pTAppointment.findMany({
      where: { schoolId: session.schoolId },
      include: {
        teacher: { include: { user: { select: { fullName: true } } } },
        student: { include: { user: { select: { fullName: true } } } },
        parent: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { scheduledAt: "asc" },
    });
    return NextResponse.json({ appointments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("communication:write");
    const body = await req.json();
    const data = bookPtmSchema.parse(body);

    const parent = await prisma.parentProfile.findFirst({
      where: { userId: session.userId, schoolId: session.schoolId },
    });
    if (!parent) {
      throw new ApiError(403, "PARENT_ONLY", "Parent profile required to schedule PTM");
    }

    const appointment = await prisma.pTAppointment.create({
      data: {
        schoolId: session.schoolId,
        parentId: parent.id,
        teacherId: data.teacherId,
        studentId: data.studentId,
        scheduledAt: new Date(data.scheduledAt),
        notes: data.notes ?? null,
      },
    });
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
