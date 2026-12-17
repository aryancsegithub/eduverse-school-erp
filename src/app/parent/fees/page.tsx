import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { FinanceManager } from "@/components/erp/finance-manager";

export default async function ParentFeesPage() {
  const session = await requirePortalAccess(["PARENT"]);

  return (
    <PortalShell user={session}>
      <FinanceManager students={[]} canWrite={false} />
    </PortalShell>
  );
}
