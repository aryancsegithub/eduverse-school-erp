import { RoleCode } from "@prisma/client";

export type PermissionCode =
  | "platform:manage"
  | "school:manage"
  | "students:read"
  | "students:write"
  | "admissions:read"
  | "admissions:write"
  | "staff:read"
  | "staff:write"
  | "attendance:read"
  | "attendance:write"
  | "academics:read"
  | "academics:write"
  | "exams:read"
  | "exams:write"
  | "finance:read"
  | "finance:write"
  | "communication:read"
  | "communication:write"
  | "operations:read"
  | "operations:write"
  | "hr:read"
  | "hr:write"
  | "ai:tutor"
  | "ai:teacher"
  | "ai:principal"
  | "ai:parent"
  | "ai:kids"
  | "labs:access"
  | "marketplace:manage"
  | "marketplace:book"
  | "analytics:read";

const ROLE_PERMISSIONS: Record<RoleCode, PermissionCode[]> = {
  SUPER_ADMIN: [
    "platform:manage",
    "school:manage",
    "students:read",
    "students:write",
    "admissions:read",
    "admissions:write",
    "staff:read",
    "staff:write",
    "attendance:read",
    "attendance:write",
    "academics:read",
    "academics:write",
    "exams:read",
    "exams:write",
    "finance:read",
    "finance:write",
    "communication:read",
    "communication:write",
    "operations:read",
    "operations:write",
    "hr:read",
    "hr:write",
    "ai:tutor",
    "ai:teacher",
    "ai:principal",
    "ai:parent",
    "ai:kids",
    "labs:access",
    "marketplace:manage",
    "marketplace:book",
    "analytics:read",
  ],
  SCHOOL_ADMIN: [
    "school:manage",
    "students:read",
    "students:write",
    "admissions:read",
    "admissions:write",
    "staff:read",
    "staff:write",
    "attendance:read",
    "attendance:write",
    "academics:read",
    "academics:write",
    "exams:read",
    "exams:write",
    "finance:read",
    "finance:write",
    "communication:read",
    "communication:write",
    "operations:read",
    "operations:write",
    "hr:read",
    "hr:write",
    "ai:principal",
    "analytics:read",
  ],
  PRINCIPAL: [
    "school:manage",
    "students:read",
    "students:write",
    "admissions:read",
    "admissions:write",
    "staff:read",
    "staff:write",
    "attendance:read",
    "attendance:write",
    "academics:read",
    "academics:write",
    "exams:read",
    "exams:write",
    "finance:read",
    "finance:write",
    "communication:read",
    "communication:write",
    "operations:read",
    "operations:write",
    "hr:read",
    "hr:write",
    "ai:principal",
    "analytics:read",
  ],
  TEACHER: [
    "students:read",
    "attendance:read",
    "attendance:write",
    "academics:read",
    "academics:write",
    "exams:read",
    "exams:write",
    "communication:read",
    "communication:write",
    "ai:teacher",
    "labs:access",
    "analytics:read",
  ],
  STUDENT: [
    "attendance:read",
    "academics:read",
    "exams:read",
    "communication:read",
    "ai:tutor",
    "ai:kids",
    "labs:access",
  ],
  PARENT: [
    "students:read",
    "attendance:read",
    "academics:read",
    "exams:read",
    "finance:read",
    "communication:read",
    "communication:write",
    "ai:parent",
    "marketplace:book",
  ],
  HOME_TUTOR: [
    "marketplace:manage",
    "communication:read",
    "communication:write",
    "ai:teacher",
  ],
  STAFF: [
    "students:read",
    "operations:read",
    "operations:write",
    "communication:read",
  ],
  ACCOUNTANT: [
    "students:read",
    "finance:read",
    "finance:write",
    "hr:read",
    "analytics:read",
  ],
  LIBRARIAN: [
    "students:read",
    "operations:read",
    "operations:write",
  ],
};

export function getPermissionsForRole(role: RoleCode): PermissionCode[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function roleHasPermission(
  role: RoleCode,
  permission: PermissionCode
): boolean {
  return getPermissionsForRole(role).includes(permission);
}
