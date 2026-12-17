import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AttendanceManager } from "@/components/erp/attendance-manager";

export default async function TeacherAttendancePage() {
  const session = await requirePortalAccess(["TEACHER"]);
  const sections = await prisma.section.findMany({
    where: { schoolId: session.schoolId! },
    include: { classLevel: true },
    orderBy: { name: "asc" },
  });

  return (
    <PortalShell user={session}>
      <AttendanceManager sections={sections} />
    </PortalShell>
  );
}
