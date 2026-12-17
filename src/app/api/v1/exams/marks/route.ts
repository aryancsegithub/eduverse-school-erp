import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

function computeGrade(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 35) return "D";
  return "F";
}

const saveMarksSchema = z.object({
  examScheduleId: z.string().min(1),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        marksObtained: z.number().min(0).max(500),
        remarks: z.string().max(200).optional(),
      })
    )
    .min(1),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:read");
    const examScheduleId = req.nextUrl.searchParams.get("examScheduleId");
    if (!examScheduleId) {
      return NextResponse.json({ marks: [] });
    }

    const schedule = await prisma.examSchedule.findUnique({
      where: { id: examScheduleId },
      include: { examination: true },
    });
    if (!schedule || schedule.examination.schoolId !== session.schoolId) {
      throw new ApiError(404, "NOT_FOUND", "Exam schedule not found");
    }

    const marks = await prisma.examMark.findMany({
      where: { examScheduleId },
      include: {
        student: { include: { user: { select: { fullName: true } } } },
      },
    });
    return NextResponse.json({ marks });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:write");
    const body = await req.json();
    const data = saveMarksSchema.parse(body);

    const schedule = await prisma.examSchedule.findUnique({
      where: { id: data.examScheduleId },
      include: { examination: true },
    });
    if (!schedule || schedule.examination.schoolId !== session.schoolId) {
      throw new ApiError(404, "NOT_FOUND", "Exam schedule not found");
    }

    const results = await prisma.$transaction(
      data.entries.map((entry) => {
        const pct = (entry.marksObtained / schedule.maxMarks) * 100;
        const grade = computeGrade(pct);
        return prisma.examMark.upsert({
          where: {
            examScheduleId_studentId: {
              examScheduleId: schedule.id,
              studentId: entry.studentId,
            },
          },
          update: {
            marksObtained: entry.marksObtained,
            grade,
            remarks: entry.remarks ?? null,
            enteredById: session.userId,
          },
          create: {
            examScheduleId: schedule.id,
            studentId: entry.studentId,
            marksObtained: entry.marksObtained,
            grade,
            remarks: entry.remarks ?? null,
            enteredById: session.userId,
          },
        });
      })
    );

    return NextResponse.json({ count: results.length, marks: results }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
