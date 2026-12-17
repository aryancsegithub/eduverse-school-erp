import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireSession();
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        locale: true,
        preferences: true,
        mfaEnabled: true,
      },
    });
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

const patchPreferencesSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().max(20).optional(),
  avatarUrl: z.string().max(500).optional(),
  locale: z.enum(["en", "hi"]).optional(),
  preferences: z
    .object({
      theme: z.enum(["light", "dark", "system"]).optional(),
      fontSize: z.enum(["small", "normal", "large"]).optional(),
      reducedMotion: z.boolean().optional(),
      pinnedModules: z.array(z.string()).optional(),
      recentModules: z.array(z.string()).optional(),
      notifications: z
        .object({
          attendance: z.boolean().optional(),
          homework: z.boolean().optional(),
          exams: z.boolean().optional(),
          fees: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const data = patchPreferencesSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "User not found");
    }

    let newPasswordHash: string | undefined;
    if (data.newPassword) {
      if (!data.currentPassword) {
        throw new ApiError(400, "PASSWORD_REQUIRED", "Current password is required");
      }
      const valid = await verifyPassword(data.currentPassword, existing.passwordHash);
      if (!valid) {
        throw new ApiError(400, "INVALID_PASSWORD", "Current password is incorrect");
      }
      newPasswordHash = await hashPassword(data.newPassword);
    }

    const currentPrefs = (existing.preferences as Record<string, unknown>) ?? {};
    const mergedPrefs = data.preferences
      ? { ...currentPrefs, ...data.preferences }
      : currentPrefs;

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        ...(data.fullName ? { fullName: data.fullName } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
        ...(data.locale ? { locale: data.locale } : {}),
        ...(newPasswordHash ? { passwordHash: newPasswordHash } : {}),
        preferences: mergedPrefs as never,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        locale: true,
        preferences: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
