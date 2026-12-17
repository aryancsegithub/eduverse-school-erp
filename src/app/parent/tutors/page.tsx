import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { TutorMarketplace } from "@/components/marketplace/tutor-marketplace";

export default async function ParentTutorsPage() {
  const session = await requirePortalAccess(["PARENT"]);

  return (
    <PortalShell user={session}>
      <TutorMarketplace isTutorView={false} />
    </PortalShell>
  );
}
