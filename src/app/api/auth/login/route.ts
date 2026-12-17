import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { verifyPassword } from "@/server/auth/password";
import {
  createSession,
  SESSION_COOKIE_NAME,
} from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";
import { enforceRateLimit } from "@/server/security/rate-limit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    enforceRateLimit({ key: `login:${ip}`, limit: 20, windowMs: 60_000 });
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          include: { role: true, school: true },
        },
        tutorProfile: true,
      },
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    const activeMembership = user.memberships[0];
    if (
      activeMembership &&
      activeMembership.school.status === "SUSPENDED" &&
      !user.isSuperAdmin
    ) {
      throw new ApiError(
        403,
        "SCHOOL_SUSPENDED",
        "Your institution account is currently suspended"
      );
    }

    const { token, expiresAt } = await createSession({
      userId: user.id,
      activeSchoolId: activeMembership?.schoolId ?? null,
      ipAddress: req.headers.get("x-forwarded-for") ?? null,
      userAgent: req.headers.get("user-agent") ?? null,
    });

    await recordAuditLog({
      schoolId: activeMembership?.schoolId ?? null,
      userId: user.id,
      action: "AUTH_LOGIN",
      entityType: "User",
      entityId: user.id,
    });

    const roleCode = user.isSuperAdmin
      ? "SUPER_ADMIN"
      : activeMembership?.role.code ?? (user.tutorProfile ? "HOME_TUTOR" : "STUDENT");

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleCode,
        schoolId: activeMembership?.schoolId ?? null,
        schoolName: activeMembership?.school.name ?? null,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
