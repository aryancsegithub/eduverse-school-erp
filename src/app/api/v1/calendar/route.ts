import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireTenantSession();
    const schoolId = session.schoolId;

    const [exams, assignments, events, ptms, invoices] = await Promise.all([
      prisma.examination.findMany({ where: { schoolId }, take: 20 }),
      prisma.assignment.findMany({
        where: { schoolId },
        include: { subject: true },
        take: 20,
      }),
      prisma.schoolEvent.findMany({ where: { schoolId }, take: 20 }),
      prisma.pTAppointment.findMany({
        where: { schoolId },
        include: { teacher: { include: { user: { select: { fullName: true } } } } },
        take: 20,
      }),
      prisma.feeInvoice.findMany({
        where: { schoolId, status: { in: ["UNPAID", "PARTIAL", "OVERDUE"] } },
        take: 20,
      }),
    ]);

    const items = [
      ...exams.map((e) => ({
        id: `exam-${e.id}`,
        title: e.name,
        category: "EXAM",
        date: e.startDate.toISOString(),
        color: "#8425EA",
      })),
      ...assignments.map((a) => ({
        id: `hw-${a.id}`,
        title: `${a.title} (${a.subject.name})`,
        category: "ASSIGNMENT",
        date: a.dueDate.toISOString(),
        color: "#1769E8",
      })),
      ...events.map((ev) => ({
        id: `ev-${ev.id}`,
        title: ev.title,
        category: "EVENT",
        date: ev.eventDate.toISOString(),
        color: "#00B52E",
      })),
      ...ptms.map((p) => ({
        id: `ptm-${p.id}`,
        title: `PTM with ${p.teacher.user.fullName}`,
        category: "PTM",
        date: p.scheduledAt.toISOString(),
        color: "#00BDD6",
      })),
      ...invoices.map((inv) => ({
        id: `fee-${inv.id}`,
        title: `Fee Due: ${inv.title} (${inv.invoiceNo})`,
        category: "FEE_DEADLINE",
        date: inv.dueDate.toISOString(),
        color: "#FF7000",
      })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
