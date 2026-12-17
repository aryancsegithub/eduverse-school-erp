import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { KidsStudio } from "@/components/ai/kids-studio";

export default async function StudentKidsPage() {
  const session = await requirePortalAccess(["STUDENT", "PARENT"]);

  return (
    <PortalShell user={session}>
      <KidsStudio />
    </PortalShell>
  );
}
