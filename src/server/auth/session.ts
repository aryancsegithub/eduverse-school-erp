import { cookies } from "next/headers";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { generateSessionToken, hashToken } from "@/server/auth/password";
import {
  getPermissionsForRole,
  PermissionCode,
  roleHasPermission,
} from "@/server/auth/rbac";
import { ApiError } from "@/server/errors/api-error";

export const SESSION_COOKIE_NAME = "eduverse_session";
const SESSION_TTL_DAYS = 7;

export interface AuthSession {
  sessionId: string;
  userId: string;
  email: string;
  fullName: string;
  isSuperAdmin: boolean;
  isDemo: boolean;
  locale: string;
  schoolId: string | null;
  schoolName: string | null;
  roleCode: RoleCode;
  permissions: PermissionCode[];
}

export async function createSession(params: {
  userId: string;
  activeSchoolId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.session.create({
    data: {
      userId: params.userId,
      activeSchoolId: params.activeSchoolId ?? null,
      tokenHash,
      expiresAt,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
    },
  });

  await prisma.user.update({
    where: { id: params.userId },
    data: { lastLoginAt: new Date() },
  });

  return { token, expiresAt };
}

export async function getSessionFromToken(
  rawToken: string | undefined | null
): Promise<AuthSession | null> {
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const sessionRecord = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          memberships: {
            where: { status: "ACTIVE" },
            include: {
              role: true,
              school: true,
            },
          },
          tutorProfile: true,
        },
      },
    },
  });

  if (!sessionRecord || sessionRecord.expiresAt < new Date()) {
    return null;
  }

  if (!sessionRecord.user.isActive) {
    return null;
  }

  const user = sessionRecord.user;
  const activeMembership =
    user.memberships.find(
      (m) => m.schoolId === sessionRecord.activeSchoolId
    ) ?? user.memberships[0];

  let roleCode: RoleCode = "STUDENT";
  let schoolId: string | null = null;
  let schoolName: string | null = null;

  if (user.isSuperAdmin) {
    roleCode = "SUPER_ADMIN";
    if (activeMembership) {
      schoolId = activeMembership.schoolId;
      schoolName = activeMembership.school.name;
    }
  } else if (activeMembership) {
    roleCode = activeMembership.role.code;
    schoolId = activeMembership.schoolId;
    schoolName = activeMembership.school.name;
  } else if (user.tutorProfile) {
    roleCode = "HOME_TUTOR";
  }

  return {
    sessionId: sessionRecord.id,
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    isSuperAdmin: user.isSuperAdmin,
    isDemo: user.isDemo,
    locale: user.locale,
    schoolId,
    schoolName,
    roleCode,
    permissions: getPermissionsForRole(roleCode),
  };
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getSessionFromToken(rawToken);
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }
  return session;
}

export async function requirePermission(
  permission: PermissionCode
): Promise<AuthSession> {
  const session = await requireSession();
  if (
    !session.isSuperAdmin &&
    !roleHasPermission(session.roleCode, permission)
  ) {
    throw new ApiError(
      403,
      "FORBIDDEN",
      `Missing required permission: ${permission}`
    );
  }
  return session;
}

export async function requireTenantSession(
  permission?: PermissionCode
): Promise<AuthSession & { schoolId: string }> {
  const session = permission
    ? await requirePermission(permission)
    : await requireSession();

  if (!session.schoolId) {
    throw new ApiError(
      403,
      "TENANT_REQUIRED",
      "An active school context is required for this operation"
    );
  }

  return session as AuthSession & { schoolId: string };
}

export async function destroySession(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await prisma.session.deleteMany({
    where: { tokenHash },
  });
}
