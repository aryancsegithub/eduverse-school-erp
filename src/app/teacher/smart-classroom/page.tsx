import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { SmartClassroomBoard } from "@/components/ai/smart-classroom-board";

export default async function TeacherSmartClassroomPage() {
  const session = await requirePortalAccess(["TEACHER"]);
  const schoolId = session.schoolId!;

  const [sections, subjects] = await Promise.all([
    prisma.section.findMany({ where: { schoolId }, include: { classLevel: true } }),
    prisma.subject.findMany({ where: { schoolId } }),
  ]);

  return (
    <PortalShell user={session}>
      <SmartClassroomBoard sections={sections} subjects={subjects} />
    </PortalShell>
  );
}
