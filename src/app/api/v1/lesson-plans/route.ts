import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createPlanSchema = z.object({
  classLevelId: z.string().min(1),
  subjectId: z.string().min(1),
  title: z.string().min(2).max(160),
  objectives: z.string().min(3),
  content: z.string().min(3),
  scheduledDate: z.string().optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("academics:read");
    const plans = await prisma.lessonPlan.findMany({
      where: { schoolId: session.schoolId },
      include: {
        classLevel: true,
        subject: true,
        teacher: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = createPlanSchema.parse(body);

    const teacher = await prisma.teacherProfile.findFirst({
      where: { schoolId: session.schoolId, userId: session.userId },
    });
    const fallbackTeacher =
      teacher ??
      (await prisma.teacherProfile.findFirst({
        where: { schoolId: session.schoolId },
      }));

    if (!fallbackTeacher) {
      throw new ApiError(400, "NO_TEACHER", "No teacher profile found");
    }

    const plan = await prisma.lessonPlan.create({
      data: {
        schoolId: session.schoolId,
        classLevelId: data.classLevelId,
        subjectId: data.subjectId,
        teacherId: fallbackTeacher.id,
        title: data.title,
        objectives: data.objectives,
        content: data.content,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
      },
    });

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
