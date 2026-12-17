import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { VirtualLabsStudio } from "@/components/ai/virtual-labs-studio";

export default async function StudentLabsPage() {
  const session = await requirePortalAccess(["STUDENT", "TEACHER"]);
  const experiments = await prisma.virtualLabExperiment.findMany({
    where: {
      OR: [{ schoolId: session.schoolId }, { schoolId: null }],
    },
    orderBy: { subject: "asc" },
  });

  return (
    <PortalShell user={session}>
      <VirtualLabsStudio experiments={experiments} />
    </PortalShell>
  );
}
