import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

const progressSchema = z.object({
  activityType: z.enum(["TRACING", "PHONICS", "MATH", "STORY"]),
  itemKey: z.string().min(1).max(60),
  score: z.number().int().min(0).max(100).default(100),
});

export async function GET() {
  try {
    const session = await requireTenantSession("ai:kids");
    const student = await prisma.student.findFirst({
      where: { userId: session.userId, schoolId: session.schoolId },
    });
    if (!student) return NextResponse.json({ progress: [] });

    const progress = await prisma.kidsProgress.findMany({
      where: { studentId: student.id, schoolId: session.schoolId },
      orderBy: { completedAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ progress });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("ai:kids");
    const body = await req.json();
    const data = progressSchema.parse(body);

    const student = await prisma.student.findFirst({
      where: { userId: session.userId, schoolId: session.schoolId },
    });
    if (!student) {
      return NextResponse.json({ ok: true, localOnly: true });
    }

    const entry = await prisma.kidsProgress.create({
      data: {
        schoolId: session.schoolId,
        studentId: student.id,
        activityType: data.activityType,
        itemKey: data.itemKey,
        score: data.score,
      },
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
