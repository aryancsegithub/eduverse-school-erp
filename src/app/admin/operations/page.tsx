import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminOperationsPage() {
  const session = await requirePortalAccess(["PRINCIPAL", "SCHOOL_ADMIN", "STAFF", "LIBRARIAN"]);
  const schoolId = session.schoolId!;

  const [booksCount, vehiclesCount, visitorsCount, ticketsCount, payrollCount] =
    await Promise.all([
      prisma.libraryBook.count({ where: { schoolId } }),
      prisma.vehicle.count({ where: { schoolId } }),
      prisma.visitorLog.count({ where: { schoolId } }),
      prisma.supportTicket.count({ where: { schoolId } }),
      prisma.payrollRun.count({ where: { schoolId } }),
    ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Campus Operations & HR</h2>
          <p className="text-sm text-slate-500">
            Transport fleet, Library catalog, QR Visitor Logs, Support Tickets & Payroll.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Library Books</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{booksCount}</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Transport Fleet</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{vehiclesCount}</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Visitor Logs</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{visitorsCount}</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Support Tickets</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{ticketsCount}</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-500">Payroll Runs</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{payrollCount}</CardContent>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
