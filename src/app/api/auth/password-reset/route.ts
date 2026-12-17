import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { hashPassword, hashToken } from "@/server/auth/password";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { enforceRateLimit } from "@/server/security/rate-limit";

const requestResetSchema = z.object({
  email: z.string().email(),
});

const confirmResetSchema = z.object({
  email: z.string().email(),
  otp: z.string().min(6).max(10),
  newPassword: z.string().min(8).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    enforceRateLimit({ key: `pwreset:${ip}`, limit: 5, windowMs: 60_000 });

    const body = await req.json();
    const { email } = requestResetSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // Never reveal account existence in public response
    if (user) {
      const code = String(crypto.randomInt(100000, 999999));
      await prisma.otpToken.create({
        data: {
          userId: user.id,
          target: user.email,
          codeHash: hashToken(code),
          purpose: "PASSWORD_RESET",
          expiresAt: new Date(Date.now() + 15 * 60_000),
        },
      });
    }

    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a reset OTP has been generated.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const data = confirmResetSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase().trim() },
    });
    if (!user) {
      throw new ApiError(400, "INVALID_OTP", "Invalid or expired reset code");
    }

    const token = await prisma.otpToken.findFirst({
      where: {
        userId: user.id,
        purpose: "PASSWORD_RESET",
        codeHash: hashToken(data.otp.trim()),
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!token) {
      throw new ApiError(400, "INVALID_OTP", "Invalid or expired reset code");
    }

    const passwordHash = await hashPassword(data.newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.otpToken.update({
        where: { id: token.id },
        data: { consumedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: user.id },
      }),
    ]);

    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  } catch (error) {
    return handleApiError(error);
  }
}
