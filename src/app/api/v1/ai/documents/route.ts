import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { chunkText } from "@/server/ai/rag";
import { handleApiError } from "@/server/errors/api-error";

const createDocSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(20).max(50000),
  classLevelId: z.string().optional(),
  subjectId: z.string().optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("academics:read");
    const documents = await prisma.aIDocument.findMany({
      where: {
        OR: [{ schoolId: session.schoolId }, { schoolId: null }],
      },
      include: { _count: { select: { chunks: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ documents });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = createDocSchema.parse(body);

    const chunks = chunkText(data.content);
    const doc = await prisma.aIDocument.create({
      data: {
        schoolId: session.schoolId,
        classLevelId: data.classLevelId ?? null,
        subjectId: data.subjectId ?? null,
        title: data.title,
        content: data.content,
        status: "INDEXED",
        chunks: {
          create: chunks.map((c, idx) => ({
            chunkIndex: idx,
            content: c,
          })),
        },
      },
      include: { _count: { select: { chunks: true } } },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
