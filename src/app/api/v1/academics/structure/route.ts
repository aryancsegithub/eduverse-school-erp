import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireTenantSession("academics:read");
    const [academicYears, classLevels, sections, subjects] = await Promise.all([
      prisma.academicYear.findMany({
        where: { schoolId: session.schoolId },
        orderBy: { startDate: "desc" },
      }),
      prisma.classLevel.findMany({
        where: { schoolId: session.schoolId },
        orderBy: { numericOrder: "asc" },
      }),
      prisma.section.findMany({
        where: { schoolId: session.schoolId },
        include: { classLevel: true },
        orderBy: { name: "asc" },
      }),
      prisma.subject.findMany({
        where: { schoolId: session.schoolId },
        include: { classLevel: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({
      academicYears,
      classLevels,
      sections,
      subjects,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

const createStructureSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("CLASS_LEVEL"),
    name: z.string().min(1).max(60),
    numericOrder: z.number().int().min(0).max(20),
  }),
  z.object({
    kind: z.literal("SECTION"),
    classLevelId: z.string().min(1),
    name: z.string().min(1).max(20),
    capacity: z.number().int().min(1).max(200).default(40),
  }),
  z.object({
    kind: z.literal("SUBJECT"),
    classLevelId: z.string().min(1),
    name: z.string().min(1).max(80),
    code: z.string().min(1).max(20),
    isElective: z.boolean().default(false),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("academics:write");
    const body = await req.json();
    const data = createStructureSchema.parse(body);

    if (data.kind === "CLASS_LEVEL") {
      const created = await prisma.classLevel.create({
        data: {
          schoolId: session.schoolId,
          name: data.name,
          numericOrder: data.numericOrder,
        },
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (data.kind === "SECTION") {
      const created = await prisma.section.create({
        data: {
          schoolId: session.schoolId,
          classLevelId: data.classLevelId,
          name: data.name,
          capacity: data.capacity,
        },
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    const created = await prisma.subject.create({
      data: {
        schoolId: session.schoolId,
        classLevelId: data.classLevelId,
        name: data.name,
        code: data.code.toUpperCase(),
        isElective: data.isElective,
      },
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
