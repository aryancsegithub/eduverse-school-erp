import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import {
  createSession,
  SESSION_COOKIE_NAME,
} from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const registerTutorSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20).optional(),
  password: z.string().min(8),
  city: z.string().min(2).max(80),
  hourlyRate: z.number().int().min(100).max(10000),
  subjects: z.array(z.string().min(1)).min(1),
  classes: z.array(z.string().min(1)).min(1),
  bio: z.string().min(10).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerTutorSchema.parse(body);
    const email = data.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "EMAIL_EXISTS", "Email is already registered");
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          phone: data.phone ?? null,
          passwordHash,
          fullName: data.fullName,
          tutorProfile: {
            create: {
              bio: data.bio,
              subjects: data.subjects,
              classes: data.classes,
              city: data.city,
              hourlyRate: data.hourlyRate,
              isVerified: false,
            },
          },
        },
      });
      return created;
    });

    const { token, expiresAt } = await createSession({
      userId: user.id,
      activeSchoolId: null,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          roleCode: "HOME_TUTOR",
        },
      },
      { status: 201 }
    );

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
