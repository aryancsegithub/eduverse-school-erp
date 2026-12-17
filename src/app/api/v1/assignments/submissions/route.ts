import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const submitSchema = z.object({
  assignmentId: z.string().min(1),
  content: z.string().min(2).max(5000),
});

const gradeSchema = z.object({
  submissionId: z.string().min(1),
  marksObtained: z.number().int().min(0).max(500),
  feedback: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:read");
    const body = await req.json();
    const data = submitSchema.parse(body);

    const student = await prisma.student.findFirst({
      where: { userId: session.userId, schoolId: session.schoolId },
    });
    if (!student) {
      throw new ApiError(403, "STUDENT_ONLY", "Only enrolled students can submit homework");
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: data.assignmentId, schoolId: session.schoolId },
    });
    if (!assignment) {
      throw new ApiError(404, "NOT_FOUND", "Assignment not found");
    }

    const submission = await prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId: assignment.id,
          studentId: student.id,
        },
      },
      update: {
        content: data.content,
        submittedAt: new Date(),
      },
      create: {
        assignmentId: assignment.id,
        studentId: student.id,
        content: data.content,
      },
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = gradeSchema.parse(body);

    const existing = await prisma.assignmentSubmission.findUnique({
      where: { id: data.submissionId },
      include: { assignment: true },
    });
    if (!existing || existing.assignment.schoolId !== session.schoolId) {
      throw new ApiError(404, "NOT_FOUND", "Submission not found");
    }

    const submission = await prisma.$transaction(async (tx) => {
      const updated = await tx.assignmentSubmission.update({
        where: { id: existing.id },
        data: {
          marksObtained: data.marksObtained,
          feedback: data.feedback ?? null,
          gradedById: session.userId,
          gradedAt: new Date(),
        },
      });

      // Award learning points when graded
      await tx.student.update({
        where: { id: existing.studentId },
        data: { points: { increment: 10 } },
      });

      return updated;
    });

    return NextResponse.json({ submission });
  } catch (error) {
    return handleApiError(error);
  }
}
