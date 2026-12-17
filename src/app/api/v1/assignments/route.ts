import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createAssignmentSchema = z.object({
  sectionId: z.string().min(1),
  subjectId: z.string().min(1),
  title: z.string().min(2).max(160),
  description: z.string().min(3),
  type: z.enum(["HOMEWORK", "ASSIGNMENT"]).default("HOMEWORK"),
  dueDate: z.string().min(4),
  maxMarks: z.number().int().min(1).max(200).default(20),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:read");
    const sectionId = req.nextUrl.searchParams.get("sectionId");

    let resolvedSectionId = sectionId;
    if (session.roleCode === "STUDENT" && !resolvedSectionId) {
      const student = await prisma.student.findUnique({
        where: { userId: session.userId },
      });
      if (student) resolvedSectionId = student.sectionId;
    }

    const assignments = await prisma.assignment.findMany({
      where: {
        schoolId: session.schoolId,
        ...(resolvedSectionId ? { sectionId: resolvedSectionId } : {}),
      },
      include: {
        subject: true,
        section: { include: { classLevel: true } },
        teacher: { include: { user: { select: { fullName: true } } } },
        submissions: {
          include: {
            student: { include: { user: { select: { fullName: true } } } },
          },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    return NextResponse.json({ assignments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = createAssignmentSchema.parse(body);

    const teacher =
      (await prisma.teacherProfile.findFirst({
        where: { schoolId: session.schoolId, userId: session.userId },
      })) ??
      (await prisma.teacherProfile.findFirst({
        where: { schoolId: session.schoolId },
      }));

    if (!teacher) {
      throw new ApiError(400, "NO_TEACHER", "No teacher profile found");
    }

    const assignment = await prisma.assignment.create({
      data: {
        schoolId: session.schoolId,
        sectionId: data.sectionId,
        subjectId: data.subjectId,
        teacherId: teacher.id,
        title: data.title,
        description: data.description,
        type: data.type,
        dueDate: new Date(data.dueDate),
        maxMarks: data.maxMarks,
      },
      include: {
        subject: true,
        section: { include: { classLevel: true } },
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
