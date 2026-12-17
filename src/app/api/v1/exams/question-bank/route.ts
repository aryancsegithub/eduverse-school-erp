import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

const createQuestionSchema = z.object({
  classLevelId: z.string().min(1),
  subjectId: z.string().min(1),
  type: z.enum(["MCQ", "SHORT", "LONG"]),
  prompt: z.string().min(5),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string().optional(),
  marks: z.number().int().min(1).max(20).default(1),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:read");
    const subjectId = req.nextUrl.searchParams.get("subjectId");

    const questions = await prisma.questionBankItem.findMany({
      where: {
        schoolId: session.schoolId,
        ...(subjectId ? { subjectId } : {}),
      },
      include: { classLevel: true, subject: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ questions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("exams:write");
    const body = await req.json();
    const data = createQuestionSchema.parse(body);

    const question = await prisma.questionBankItem.create({
      data: {
        schoolId: session.schoolId,
        classLevelId: data.classLevelId,
        subjectId: data.subjectId,
        type: data.type,
        prompt: data.prompt,
        options: data.options,
        correctAnswer: data.correctAnswer ?? null,
        marks: data.marks,
        difficulty: data.difficulty,
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
