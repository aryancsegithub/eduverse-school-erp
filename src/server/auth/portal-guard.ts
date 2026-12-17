import { redirect } from "next/navigation";
import { RoleCode } from "@prisma/client";
import { AuthSession, getSession } from "@/server/auth/session";
import { getPortalHomePath } from "@/lib/utils";

export async function requirePortalAccess(
  allowedRoles: RoleCode[]
): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.isSuperAdmin && !allowedRoles.includes(session.roleCode)) {
    redirect(getPortalHomePath(session.roleCode));
  }
  return session;
}
