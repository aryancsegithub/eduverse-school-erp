import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireSession();

    const [notifications, unreadCount, recentAnnouncements] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.notification.count({
        where: { userId: session.userId, isRead: false },
      }),
      session.schoolId
        ? prisma.announcement.findMany({
            where: { schoolId: session.schoolId },
            orderBy: { publishedAt: "desc" },
            take: 5,
          })
        : [],
    ]);

    return NextResponse.json({
      notifications,
      unreadCount,
      recentAnnouncements,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

const markSchema = z.object({
  id: z.string().optional(),
  markAll: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { id, markAll } = markSchema.parse(body);

    if (markAll) {
      await prisma.notification.updateMany({
        where: { userId: session.userId, isRead: false },
        data: { isRead: true },
      });
    } else if (id) {
      await prisma.notification.updateMany({
        where: { id, userId: session.userId },
        data: { isRead: true },
      });
    }

    const unreadCount = await prisma.notification.count({
      where: { userId: session.userId, isRead: false },
    });

    return NextResponse.json({ ok: true, unreadCount });
  } catch (error) {
    return handleApiError(error);
  }
}
