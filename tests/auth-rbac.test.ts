import { describe, it, expect } from "vitest";
import { roleHasPermission, getPermissionsForRole } from "@/server/auth/rbac";
import { hashPassword, verifyPassword, hashToken } from "@/server/auth/password";
import { getPortalHomePath } from "@/lib/utils";

describe("Phase 2: RBAC, Password & Routing", () => {
  it("enforces role permissions strictly", () => {
    expect(roleHasPermission("PRINCIPAL", "finance:write")).toBe(true);
    expect(roleHasPermission("PRINCIPAL", "platform:manage")).toBe(false);
    expect(roleHasPermission("STUDENT", "finance:write")).toBe(false);
    expect(roleHasPermission("STUDENT", "ai:tutor")).toBe(true);
    expect(roleHasPermission("TEACHER", "exams:write")).toBe(true);
    expect(roleHasPermission("PARENT", "ai:parent")).toBe(true);
    expect(roleHasPermission("SUPER_ADMIN", "platform:manage")).toBe(true);
    expect(getPermissionsForRole("HOME_TUTOR")).toContain("marketplace:manage");
  });

  it("hashes and verifies passwords and session tokens", async () => {
    const hash = await hashPassword("Demo@1234");
    expect(hash).not.toBe("Demo@1234");
    expect(await verifyPassword("Demo@1234", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);

    const t1 = hashToken("abc123");
    const t2 = hashToken("abc123");
    expect(t1).toBe(t2);
    expect(t1.length).toBe(64);
  });

  it("maps roles to dedicated portal home paths", () => {
    expect(getPortalHomePath("SUPER_ADMIN")).toBe("/super-admin");
    expect(getPortalHomePath("PRINCIPAL")).toBe("/admin");
    expect(getPortalHomePath("TEACHER")).toBe("/teacher");
    expect(getPortalHomePath("STUDENT")).toBe("/student");
    expect(getPortalHomePath("PARENT")).toBe("/parent");
    expect(getPortalHomePath("HOME_TUTOR")).toBe("/tutor");
  });
});
