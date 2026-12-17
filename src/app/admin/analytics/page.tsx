import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AIChatPanel } from "@/components/ai/ai-chat-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminAnalyticsPage() {
  const session = await requirePortalAccess(["PRINCIPAL", "SCHOOL_ADMIN", "ACCOUNTANT"]);
  const schoolId = session.schoolId!;

  const [presentCount, totalAttendance, paidAgg, unpaidAgg, atRiskStudents] =
    await Promise.all([
      prisma.attendanceRecord.count({ where: { schoolId, status: "PRESENT" } }),
      prisma.attendanceRecord.count({ where: { schoolId } }),
      prisma.feeInvoice.aggregate({
        where: { schoolId },
        _sum: { paidAmount: true, totalAmount: true },
      }),
      prisma.feeInvoice.count({
        where: { schoolId, status: { in: ["UNPAID", "PARTIAL", "OVERDUE"] } },
      }),
      prisma.attendanceRecord.groupBy({
        by: ["studentId"],
        where: { schoolId, status: "ABSENT", studentId: { not: null } },
        _count: true,
        having: { studentId: { _count: { gte: 2 } } },
      }),
    ]);

  const attPct =
    totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) : "0.0";
  const collected = paidAgg._sum.paidAmount ?? 0;
  const billed = paidAgg._sum.totalAmount ?? 0;

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold">School Analytics & Principal AI</h2>
            <p className="text-sm text-slate-500">
              Recorded database metrics are clearly separated from AI-generated insights.
            </p>
          </div>
          <Badge variant="success">Recorded DB Metrics</Badge>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Attendance Rate</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{attPct}%</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Fees Collected</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">
              ₹{collected.toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Total Billed / Open Invoices</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">
              ₹{billed.toLocaleString("en-IN")} ({unpaidAgg} open)
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Early-Warning Indicators</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">
              {atRiskStudents.length} <span className="text-xs font-normal text-slate-500">flagged</span>
            </CardContent>
          </Card>
        </div>

        <AIChatPanel
          product="PRINCIPAL_AI"
          title="Principal AI Assistant"
          description="Ask natural-language questions about attendance, fees, admissions, and academic performance—grounded in live school SQL metrics."
          suggestions={[
            "What is the attendance percentage and total outstanding fees?",
            "Generate a brief monthly executive school summary",
            "How many admissions are currently pending review?",
          ]}
        />
      </div>
    </PortalShell>
  );
}
