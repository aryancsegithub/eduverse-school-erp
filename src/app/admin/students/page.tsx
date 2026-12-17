import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { StudentsManager } from "@/components/erp/students-manager";

export default async function AdminStudentsPage() {
  const session = await requirePortalAccess(["PRINCIPAL", "SCHOOL_ADMIN", "STAFF"]);
  const schoolId = session.schoolId!;

  const [classes, sections] = await Promise.all([
    prisma.classLevel.findMany({
      where: { schoolId },
      orderBy: { numericOrder: "asc" },
    }),
    prisma.section.findMany({
      where: { schoolId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <PortalShell user={session}>
      <StudentsManager classes={classes} sections={sections} />
    </PortalShell>
  );
}
