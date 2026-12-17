import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { FinanceManager } from "@/components/erp/finance-manager";

export default async function AdminFinancePage() {
  const session = await requirePortalAccess(["PRINCIPAL", "SCHOOL_ADMIN", "ACCOUNTANT"]);
  const students = await prisma.student.findMany({
    where: { schoolId: session.schoolId! },
    include: { user: { select: { fullName: true } } },
    take: 50,
  });

  return (
    <PortalShell user={session}>
      <FinanceManager students={students} canWrite={true} />
    </PortalShell>
  );
}
