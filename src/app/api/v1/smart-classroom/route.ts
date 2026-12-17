import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createSessionSchema = z.object({
  sectionId: z.string().min(1),
  subjectId: z.string().min(1),
  title: z.string().min(2).max(160),
});

const createPollSchema = z.object({
  kind: z.literal("POLL"),
  sessionId: z.string().min(1),
  question: z.string().min(3),
  options: z.array(z.string().min(1)).min(2).max(6),
});

export async function GET() {
  try {
    const session = await requireTenantSession("academics:read");
    const sessions = await prisma.smartClassSession.findMany({
      where: { schoolId: session.schoolId },
      include: {
        section: { include: { classLevel: true } },
        subject: true,
        polls: true,
      },
      orderBy: { startedAt: "desc" },
      take: 20,
    });
    return NextResponse.json({ sessions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();

    if (body?.kind === "POLL") {
      const pollData = createPollSchema.parse(body);
      const poll = await prisma.smartClassPoll.create({
        data: {
          sessionId: pollData.sessionId,
          question: pollData.question,
          options: pollData.options,
        },
      });
      return NextResponse.json({ poll }, { status: 201 });
    }

    const data = createSessionSchema.parse(body);
    const teacher =
      (await prisma.teacherProfile.findFirst({
        where: { schoolId: session.schoolId, userId: session.userId },
      })) ??
      (await prisma.teacherProfile.findFirst({
        where: { schoolId: session.schoolId },
      }));

    if (!teacher) {
      throw new ApiError(400, "NO_TEACHER", "Teacher profile required");
    }

    const created = await prisma.smartClassSession.create({
      data: {
        schoolId: session.schoolId,
        sectionId: data.sectionId,
        subjectId: data.subjectId,
        teacherId: teacher.id,
        title: data.title,
        status: "LIVE",
      },
    });
    return NextResponse.json({ session: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
