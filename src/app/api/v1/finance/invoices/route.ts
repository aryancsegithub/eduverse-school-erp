import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const createInvoiceSchema = z.object({
  studentId: z.string().min(1),
  title: z.string().min(2).max(160),
  dueDate: z.string().min(4),
  subtotal: z.number().int().min(1),
  discount: z.number().int().min(0).default(0),
  fine: z.number().int().min(0).default(0),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireTenantSession("finance:read");
    const studentIdParam = req.nextUrl.searchParams.get("studentId");

    let allowedStudentIds: string[] | undefined;
    if (session.roleCode === "PARENT") {
      const parent = await prisma.parentProfile.findUnique({
        where: { userId: session.userId },
        include: { childrenLinks: true },
      });
      allowedStudentIds = parent?.childrenLinks.map((l) => l.studentId) ?? [];
    } else if (session.roleCode === "STUDENT") {
      const st = await prisma.student.findUnique({
        where: { userId: session.userId },
      });
      allowedStudentIds = st ? [st.id] : [];
    }

    const invoices = await prisma.feeInvoice.findMany({
      where: {
        schoolId: session.schoolId,
        ...(studentIdParam ? { studentId: studentIdParam } : {}),
        ...(allowedStudentIds ? { studentId: { in: allowedStudentIds } } : {}),
      },
      include: {
        student: {
          include: {
            user: { select: { fullName: true } },
            classLevel: true,
            section: true,
          },
        },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ invoices });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("finance:write");
    const body = await req.json();
    const data = createInvoiceSchema.parse(body);

    const student = await prisma.student.findFirst({
      where: { id: data.studentId, schoolId: session.schoolId },
    });
    if (!student) {
      throw new ApiError(404, "STUDENT_NOT_FOUND", "Student not found");
    }

    const totalAmount = Math.max(0, data.subtotal - data.discount + data.fine);
    const count = await prisma.feeInvoice.count({
      where: { schoolId: session.schoolId },
    });
    const invoiceNo = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const invoice = await prisma.feeInvoice.create({
      data: {
        schoolId: session.schoolId,
        studentId: student.id,
        invoiceNo,
        title: data.title,
        dueDate: new Date(data.dueDate),
        subtotal: data.subtotal,
        discount: data.discount,
        fine: data.fine,
        totalAmount,
      },
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
