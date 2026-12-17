import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { SettingsManager } from "@/components/settings/settings-manager";

export default async function SettingsPage() {
  const session = await requirePortalAccess([
    "SUPER_ADMIN",
    "PRINCIPAL",
    "SCHOOL_ADMIN",
    "TEACHER",
    "STUDENT",
    "PARENT",
    "HOME_TUTOR",
    "STAFF",
    "ACCOUNTANT",
    "LIBRARIAN",
  ]);

  return (
    <PortalShell user={session}>
      <SettingsManager />
    </PortalShell>
  );
}
