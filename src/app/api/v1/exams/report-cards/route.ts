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

const generateSchema = z.object({
  examinationId: z.string().min(1),
  publish: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:read");
    const studentIdParam = req.nextUrl.searchParams.get("studentId");

    let studentIdFilter = studentIdParam ?? undefined;
    if (session.roleCode === "STUDENT") {
      const st = await prisma.student.findUnique({
        where: { userId: session.userId },
      });
      studentIdFilter = st?.id;
    }

    const reportCards = await prisma.reportCard.findMany({
      where: {
        schoolId: session.schoolId,
        ...(studentIdFilter ? { studentId: studentIdFilter } : {}),
      },
      include: {
        examination: true,
        student: {
          include: {
            user: { select: { fullName: true } },
            classLevel: true,
            section: true,
          },
        },
      },
      orderBy: { percentage: "desc" },
    });

    return NextResponse.json({ reportCards });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:write");
    const body = await req.json();
    const { examinationId, publish } = generateSchema.parse(body);

    const exam = await prisma.examination.findFirst({
      where: { id: examinationId, schoolId: session.schoolId },
      include: {
        schedules: {
          include: {
            subject: true,
            marks: true,
          },
        },
      },
    });

    if (!exam) {
      throw new ApiError(404, "NOT_FOUND", "Examination not found");
    }

    const studentMap = new Map<
      string,
      {
        totalMarks: number;
        maxMarks: number;
        subjects: { name: string; obtained: number; max: number }[];
      }
    >();

    for (const sched of exam.schedules) {
      for (const mark of sched.marks) {
        const entry = studentMap.get(mark.studentId) ?? {
          totalMarks: 0,
          maxMarks: 0,
          subjects: [],
        };
        entry.totalMarks += mark.marksObtained;
        entry.maxMarks += sched.maxMarks;
        entry.subjects.push({
          name: sched.subject.name,
          obtained: mark.marksObtained,
          max: sched.maxMarks,
        });
        studentMap.set(mark.studentId, entry);
      }
    }

    const generated = await prisma.$transaction(async (tx) => {
      const cards = [];
      for (const [studentId, agg] of studentMap.entries()) {
        const pct = agg.maxMarks > 0 ? (agg.totalMarks / agg.maxMarks) * 100 : 0;
        const grade = computeGrade(pct);
        const card = await tx.reportCard.upsert({
          where: {
            examinationId_studentId: { examinationId: exam.id, studentId },
          },
          update: {
            totalMarks: agg.totalMarks,
            maxMarks: agg.maxMarks,
            percentage: Number(pct.toFixed(2)),
            grade,
            summary: { subjects: agg.subjects },
            publishedAt: publish ? new Date() : null,
          },
          create: {
            schoolId: session.schoolId,
            examinationId: exam.id,
            studentId,
            totalMarks: agg.totalMarks,
            maxMarks: agg.maxMarks,
            percentage: Number(pct.toFixed(2)),
            grade,
            summary: { subjects: agg.subjects },
            publishedAt: publish ? new Date() : null,
          },
        });
        cards.push(card);
      }

      if (publish) {
        await tx.examination.update({
          where: { id: exam.id },
          data: { isPublished: true },
        });
      }

      return cards;
    });

    return NextResponse.json({ count: generated.length, reportCards: generated });
  } catch (error) {
    return handleApiError(error);
  }
}
