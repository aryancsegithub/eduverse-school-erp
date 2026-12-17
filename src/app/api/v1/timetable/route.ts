import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createSlotSchema = z.object({
  sectionId: z.string().min(1),
  subjectId: z.string().min(1),
  teacherId: z.string().min(1),
  dayOfWeek: z.number().int().min(1).max(6),
  startTime: z.string().min(4).max(10),
  endTime: z.string().min(4).max(10),
  room: z.string().max(40).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:read");
    const sectionId = req.nextUrl.searchParams.get("sectionId");

    const slots = await prisma.timetableSlot.findMany({
      where: {
        schoolId: session.schoolId,
        ...(sectionId ? { sectionId } : {}),
      },
      include: {
        section: { include: { classLevel: true } },
        subject: true,
        teacher: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ slots });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = createSlotSchema.parse(body);

    const ay = await prisma.academicYear.findFirst({
      where: { schoolId: session.schoolId, isCurrent: true },
    });
    if (!ay) {
      throw new ApiError(400, "NO_ACADEMIC_YEAR", "No active academic year found");
    }

    const slot = await prisma.timetableSlot.create({
      data: {
        schoolId: session.schoolId,
        academicYearId: ay.id,
        sectionId: data.sectionId,
        subjectId: data.subjectId,
        teacherId: data.teacherId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        room: data.room ?? null,
      },
      include: {
        section: { include: { classLevel: true } },
        subject: true,
        teacher: { include: { user: { select: { fullName: true } } } },
      },
    });

    return NextResponse.json({ slot }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
