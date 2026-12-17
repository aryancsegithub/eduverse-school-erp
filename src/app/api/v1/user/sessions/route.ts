import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireSession();
    const sessions = await prisma.session.findMany({
      where: { userId: session.userId, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      currentSessionId: session.sessionId,
      sessions,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

const revokeSchema = z.object({
  sessionId: z.string().min(1),
});

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { sessionId } = revokeSchema.parse(body);

    await prisma.session.deleteMany({
      where: { id: sessionId, userId: session.userId },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
