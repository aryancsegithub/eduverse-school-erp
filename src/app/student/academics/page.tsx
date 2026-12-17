import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { StudentAcademics } from "@/components/lms/student-academics";

export default async function StudentAcademicsPage() {
  const session = await requirePortalAccess(["STUDENT"]);
  const student = await prisma.student.findUnique({
    where: { userId: session.userId },
  });

  return (
    <PortalShell user={session}>
      <StudentAcademics studentId={student?.id ?? ""} />
    </PortalShell>
  );
}
