import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AcademicsManager } from "@/components/lms/academics-manager";

export default async function TeacherAssignmentsPage() {
  const session = await requirePortalAccess(["TEACHER"]);
  const schoolId = session.schoolId!;

  const [sections, subjects, classes] = await Promise.all([
    prisma.section.findMany({ where: { schoolId }, include: { classLevel: true } }),
    prisma.subject.findMany({ where: { schoolId } }),
    prisma.classLevel.findMany({ where: { schoolId }, orderBy: { numericOrder: "asc" } }),
  ]);

  return (
    <PortalShell user={session}>
      <AcademicsManager
        sections={sections}
        subjects={subjects}
        classes={classes}
        defaultTab="assignments"
      />
    </PortalShell>
  );
}
