import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const submitLabSchema = z.object({
  experimentId: z.string().min(1),
  observations: z.array(z.record(z.unknown())).min(1),
  reportText: z.string().min(5).max(5000),
});

export async function GET() {
  try {
    const session = await requireTenantSession("labs:access");
    const [experiments, submissions] = await Promise.all([
      prisma.virtualLabExperiment.findMany({
        where: {
          OR: [{ schoolId: session.schoolId }, { schoolId: null }],
        },
        orderBy: { subject: "asc" },
      }),
      prisma.labSubmission.findMany({
        where: { schoolId: session.schoolId },
        include: {
          experiment: true,
          student: { include: { user: { select: { fullName: true } } } },
        },
        orderBy: { submittedAt: "desc" },
        take: 30,
      }),
    ]);

    return NextResponse.json({ experiments, submissions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("labs:access");
    const body = await req.json();
    const data = submitLabSchema.parse(body);

    const student = await prisma.student.findFirst({
      where: { userId: session.userId, schoolId: session.schoolId },
    });
    if (!student) {
      throw new ApiError(403, "STUDENT_ONLY", "Student profile required to submit lab reports");
    }

    const submission = await prisma.labSubmission.create({
      data: {
        schoolId: session.schoolId,
        experimentId: data.experimentId,
        studentId: student.id,
        observations: data.observations as never,
        reportText: data.reportText,
      },
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
