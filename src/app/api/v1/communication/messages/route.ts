import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

const sendMessageSchema = z.object({
  recipientId: z.string().min(1),
  subject: z.string().max(160).optional(),
  body: z.string().min(1).max(2000),
});

export async function GET() {
  try {
    const session = await requireTenantSession("communication:read");
    const messages = await prisma.message.findMany({
      where: {
        schoolId: session.schoolId,
        OR: [{ senderId: session.userId }, { recipientId: session.userId }],
      },
      include: {
        sender: { select: { id: true, fullName: true } },
        recipient: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ messages });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("communication:write");
    const body = await req.json();
    const data = sendMessageSchema.parse(body);

    const message = await prisma.message.create({
      data: {
        schoolId: session.schoolId,
        senderId: session.userId,
        recipientId: data.recipientId,
        subject: data.subject ?? null,
        body: data.body,
      },
    });
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
