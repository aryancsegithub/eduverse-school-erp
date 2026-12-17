import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import {
  createSession,
  SESSION_COOKIE_NAME,
} from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { recordAuditLog } from "@/server/audit/audit-log";

const demoLoginSchema = z.object({
  role: z.enum([
    "SUPER_ADMIN",
    "PRINCIPAL",
    "TEACHER",
    "STUDENT",
    "PARENT",
    "HOME_TUTOR",
  ]),
});

const DEMO_EMAILS: Record<string, string> = {
  SUPER_ADMIN: "superadmin@eduverse.ai",
  PRINCIPAL: "principal@sunrise.eduverse.ai",
  TEACHER: "ananya.teacher@sunrise.eduverse.ai",
  STUDENT: "aarav.student@sunrise.eduverse.ai",
  PARENT: "rajesh.parent@sunrise.eduverse.ai",
  HOME_TUTOR: "vikram.tutor@eduverse.ai",
};

export async function POST(req: NextRequest) {
  try {
    if (process.env.ENABLE_DEMO_ACCOUNTS !== "true") {
      throw new ApiError(403, "DEMO_DISABLED", "Demo accounts are disabled");
    }

    const body = await req.json();
    const { role } = demoLoginSchema.parse(body);
    const email = DEMO_EMAILS[role];

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          include: { role: true, school: true },
        },
      },
    });

    if (!user || !user.isDemo) {
      throw new ApiError(
        404,
        "DEMO_NOT_SEEDED",
        "Demo account not found. Run database seed first."
      );
    }

    const activeMembership = user.memberships[0];
    const { token, expiresAt } = await createSession({
      userId: user.id,
      activeSchoolId: activeMembership?.schoolId ?? null,
      ipAddress: req.headers.get("x-forwarded-for") ?? null,
      userAgent: req.headers.get("user-agent") ?? null,
    });

    await recordAuditLog({
      schoolId: activeMembership?.schoolId ?? null,
      userId: user.id,
      action: "AUTH_DEMO_LOGIN",
      entityType: "User",
      entityId: user.id,
      metadata: { demoRole: role },
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleCode: role,
        isDemo: true,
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
