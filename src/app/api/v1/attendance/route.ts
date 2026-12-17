import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const bulkAttendanceSchema = z.object({
  date: z.string().min(4),
  sectionId: z.string().min(1),
  source: z.enum(["MANUAL", "QR", "BIOMETRIC"]).default("MANUAL"),
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(["PRESENT", "ABSENT", "LATE", "HALF_DAY"]),
        remarks: z.string().max(200).optional(),
      })
    )
    .min(1),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("attendance:read");
    const dateParam = req.nextUrl.searchParams.get("date");
    const sectionId = req.nextUrl.searchParams.get("sectionId");
    const studentId = req.nextUrl.searchParams.get("studentId");

    const dateObj = dateParam ? new Date(dateParam) : undefined;
    if (dateObj) {
      dateObj.setUTCHours(0, 0, 0, 0);
    }

    const records = await prisma.attendanceRecord.findMany({
      where: {
        schoolId: session.schoolId,
        ...(dateObj ? { date: dateObj } : {}),
        ...(sectionId ? { sectionId } : {}),
        ...(studentId ? { studentId } : {}),
      },
      include: {
        student: { include: { user: { select: { fullName: true } } } },
        section: { include: { classLevel: true } },
      },
      orderBy: { date: "desc" },
      take: 200,
    });

    return NextResponse.json({ records });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("attendance:write");
    const body = await req.json();
    const data = bulkAttendanceSchema.parse(body);

    const ay = await prisma.academicYear.findFirst({
      where: { schoolId: session.schoolId, isCurrent: true },
    });
    if (!ay) {
      throw new ApiError(400, "NO_ACADEMIC_YEAR", "No active academic year found");
    }

    const dateObj = new Date(data.date);
    dateObj.setUTCHours(0, 0, 0, 0);

    const results = await prisma.$transaction(
      data.records.map((rec) =>
        prisma.attendanceRecord.upsert({
          where: {
            schoolId_date_studentId: {
              schoolId: session.schoolId,
              date: dateObj,
              studentId: rec.studentId,
            },
          },
          update: {
            status: rec.status,
            source: data.source,
            remarks: rec.remarks ?? null,
            markedById: session.userId,
          },
          create: {
            schoolId: session.schoolId,
            academicYearId: ay.id,
            date: dateObj,
            studentId: rec.studentId,
            sectionId: data.sectionId,
            status: rec.status,
            source: data.source,
            remarks: rec.remarks ?? null,
            markedById: session.userId,
          },
        })
      )
    );

    return NextResponse.json({ count: results.length, records: results }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
