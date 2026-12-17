import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const issueCertSchema = z.object({
  studentId: z.string().min(1),
  type: z.enum(["BONAFIDE", "TC", "MERIT"]),
  remarks: z.string().max(300).optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("students:read");
    const certificates = await prisma.certificate.findMany({
      where: { schoolId: session.schoolId },
      include: {
        student: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json({ certificates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("students:write");
    const body = await req.json();
    const data = issueCertSchema.parse(body);

    const student = await prisma.student.findFirst({
      where: { id: data.studentId, schoolId: session.schoolId },
    });
    if (!student) {
      throw new ApiError(404, "STUDENT_NOT_FOUND", "Student not found");
    }

    const count = await prisma.certificate.count({
      where: { schoolId: session.schoolId },
    });
    const certificateNo = `CERT-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const certificate = await prisma.certificate.create({
      data: {
        schoolId: session.schoolId,
        studentId: student.id,
        type: data.type,
        certificateNo,
        payload: { remarks: data.remarks ?? "" },
      },
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
