import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createExamSchema = z.object({
  name: z.string().min(2).max(120),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  schedules: z
    .array(
      z.object({
        classLevelId: z.string().min(1),
        subjectId: z.string().min(1),
        examDate: z.string().min(4),
        maxMarks: z.number().int().min(10).max(500).default(100),
        passingMarks: z.number().int().min(1).max(500).default(35),
      })
    )
    .optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("exams:read");
    const examinations = await prisma.examination.findMany({
      where: { schoolId: session.schoolId },
      include: {
        schedules: {
          include: { classLevel: true, subject: true },
        },
        _count: { select: { reportCards: true } },
      },
      orderBy: { startDate: "desc" },
    });
    return NextResponse.json({ examinations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:write");
    const body = await req.json();
    const data = createExamSchema.parse(body);

    const ay = await prisma.academicYear.findFirst({
      where: { schoolId: session.schoolId, isCurrent: true },
    });
    if (!ay) {
      throw new ApiError(400, "NO_ACADEMIC_YEAR", "No active academic year found");
    }

    const exam = await prisma.examination.create({
      data: {
        schoolId: session.schoolId,
        academicYearId: ay.id,
        name: data.name,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        ...(data.schedules?.length
          ? {
              schedules: {
                create: data.schedules.map((s) => ({
                  classLevelId: s.classLevelId,
                  subjectId: s.subjectId,
                  examDate: new Date(s.examDate),
                  maxMarks: s.maxMarks,
                  passingMarks: s.passingMarks,
                })),
              },
            }
          : {}),
      },
      include: { schedules: { include: { classLevel: true, subject: true } } },
    });

    return NextResponse.json({ examination: exam }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
