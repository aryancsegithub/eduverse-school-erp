import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AdmissionsManager } from "@/components/erp/admissions-manager";

export default async function AdminAdmissionsPage() {
  const session = await requirePortalAccess(["PRINCIPAL", "SCHOOL_ADMIN", "STAFF"]);
  const classes = await prisma.classLevel.findMany({
    where: { schoolId: session.schoolId! },
    orderBy: { numericOrder: "asc" },
  });

  return (
    <PortalShell user={session}>
      <AdmissionsManager classes={classes} />
    </PortalShell>
  );
}
