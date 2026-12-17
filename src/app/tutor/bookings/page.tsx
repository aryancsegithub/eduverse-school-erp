import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { TutorMarketplace } from "@/components/marketplace/tutor-marketplace";

export default async function TutorBookingsPage() {
  const session = await requirePortalAccess(["HOME_TUTOR"]);

  return (
    <PortalShell user={session}>
      <TutorMarketplace isTutorView={true} />
    </PortalShell>
  );
}
