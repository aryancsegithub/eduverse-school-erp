import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireTenantSession("operations:read");
    const [vehicles, routes, books, visitors, events, tickets] = await Promise.all([
      prisma.vehicle.findMany({ where: { schoolId: session.schoolId } }),
      prisma.transportRoute.findMany({
        where: { schoolId: session.schoolId },
        include: { vehicle: true },
      }),
      prisma.libraryBook.findMany({ where: { schoolId: session.schoolId } }),
      prisma.visitorLog.findMany({
        where: { schoolId: session.schoolId },
        orderBy: { checkedInAt: "desc" },
        take: 30,
      }),
      prisma.schoolEvent.findMany({
        where: { schoolId: session.schoolId },
        orderBy: { eventDate: "asc" },
      }),
      prisma.supportTicket.findMany({
        where: { schoolId: session.schoolId },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({ vehicles, routes, books, visitors, events, tickets });
  } catch (error) {
    return handleApiError(error);
  }
}

const createOpsSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("BOOK"),
    title: z.string().min(2),
    author: z.string().min(2),
    category: z.string().min(2),
    totalCopies: z.number().int().min(1).default(1),
  }),
  z.object({
    kind: z.literal("VISITOR"),
    visitorName: z.string().min(2),
    phone: z.string().min(8),
    purpose: z.string().min(2),
    hostName: z.string().optional(),
  }),
  z.object({
    kind: z.literal("VEHICLE"),
    vehicleNo: z.string().min(3),
    driverName: z.string().min(2),
    driverPhone: z.string().min(8),
    capacity: z.number().int().min(4).default(40),
  }),
  z.object({
    kind: z.literal("TICKET"),
    subject: z.string().min(3),
    message: z.string().min(5),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const session = await requireTenantSession("operations:write");
    const body = await req.json();
    const data = createOpsSchema.parse(body);

    if (data.kind === "BOOK") {
      const book = await prisma.libraryBook.create({
        data: {
          schoolId: session.schoolId,
          title: data.title,
          author: data.author,
          category: data.category,
          totalCopies: data.totalCopies,
          availableCopies: data.totalCopies,
        },
      });
      return NextResponse.json({ item: book }, { status: 201 });
    }

    if (data.kind === "VISITOR") {
      const visitor = await prisma.visitorLog.create({
        data: {
          schoolId: session.schoolId,
          visitorName: data.visitorName,
          phone: data.phone,
          purpose: data.purpose,
          hostName: data.hostName ?? null,
        },
      });
      return NextResponse.json({ item: visitor }, { status: 201 });
    }

    if (data.kind === "VEHICLE") {
      const vehicle = await prisma.vehicle.create({
        data: {
          schoolId: session.schoolId,
          vehicleNo: data.vehicleNo,
          driverName: data.driverName,
          driverPhone: data.driverPhone,
          capacity: data.capacity,
        },
      });
      return NextResponse.json({ item: vehicle }, { status: 201 });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        schoolId: session.schoolId,
        userId: session.userId,
        subject: data.subject,
        message: data.message,
        priority: data.priority,
      },
    });
    return NextResponse.json({ item: ticket }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
