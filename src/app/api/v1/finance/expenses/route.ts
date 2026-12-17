import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

const createExpenseSchema = z.object({
  category: z.string().min(2).max(80),
  title: z.string().min(2).max(160),
  amount: z.number().int().min(1),
  expenseDate: z.string().min(4),
  vendor: z.string().max(120).optional(),
});

export async function GET() {
  try {
    const session = await requireTenantSession("finance:read");
    const expenses = await prisma.expense.findMany({
      where: { schoolId: session.schoolId },
      orderBy: { expenseDate: "desc" },
      take: 100,
    });
    return NextResponse.json({ expenses });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("finance:write");
    const body = await req.json();
    const data = createExpenseSchema.parse(body);

    const expense = await prisma.expense.create({
      data: {
        schoolId: session.schoolId,
        category: data.category,
        title: data.title,
        amount: data.amount,
        expenseDate: new Date(data.expenseDate),
        vendor: data.vendor ?? null,
        recordedById: session.userId,
      },
    });
    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
