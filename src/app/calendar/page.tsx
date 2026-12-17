import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { UnifiedCalendarClient } from "@/components/shared/unified-calendar";

export default async function CalendarPage() {
  const session = await requirePortalAccess([
    "PRINCIPAL",
    "SCHOOL_ADMIN",
    "TEACHER",
    "STUDENT",
    "PARENT",
    "STAFF",
  ]);

  return (
    <PortalShell user={session}>
      <UnifiedCalendarClient />
    </PortalShell>
  );
}
