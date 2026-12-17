import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const runPayrollSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2040),
});

export async function GET() {
  try {
    const session = await requireTenantSession("hr:read");
    const runs = await prisma.payrollRun.findMany({
      where: { schoolId: session.schoolId },
      include: {
        slips: {
          include: {
            staff: { include: { user: { select: { fullName: true } } } },
          },
        },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });
    return NextResponse.json({ runs });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("hr:write");
    const body = await req.json();
    const { month, year } = runPayrollSchema.parse(body);

    const staffList = await prisma.staffProfile.findMany({
      where: { schoolId: session.schoolId },
    });

    const existing = await prisma.payrollRun.findUnique({
      where: {
        schoolId_month_year: { schoolId: session.schoolId, month, year },
      },
    });
    if (existing) {
      throw new ApiError(409, "PAYROLL_EXISTS", "Payroll already processed for this month");
    }

    const totalAmount = staffList.reduce((sum, s) => sum + s.baseSalary, 0);

    const run = await prisma.payrollRun.create({
      data: {
        schoolId: session.schoolId,
        month,
        year,
        totalAmount,
        slips: {
          create: staffList.map((s) => ({
            staffId: s.id,
            basicPay: s.baseSalary,
            netPay: s.baseSalary,
          })),
        },
      },
      include: { slips: true },
    });

    return NextResponse.json({ run }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
