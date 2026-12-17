import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

const createAnnouncementSchema = z.object({
  title: z.string().min(2).max(160),
  body: z.string().min(3).max(2000),
});

export async function GET() {
  try {
    const session = await requireTenantSession("communication:read");
    const announcements = await prisma.announcement.findMany({
      where: { schoolId: session.schoolId },
      include: { publishedBy: { select: { fullName: true } } },
      orderBy: { publishedAt: "desc" },
      take: 30,
    });
    return NextResponse.json({ announcements });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("communication:write");
    const body = await req.json();
    const data = createAnnouncementSchema.parse(body);

    const announcement = await prisma.announcement.create({
      data: {
        schoolId: session.schoolId,
        title: data.title,
        body: data.body,
        publishedById: session.userId,
      },
    });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
