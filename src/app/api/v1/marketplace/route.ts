import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { ApiError, handleApiError } from "@/server/errors/api-error";

const bookSchema = z.object({
  tutorId: z.string().min(1),
  studentName: z.string().min(2),
  subject: z.string().min(2),
  scheduledAt: z.string().min(4),
  durationMins: z.number().int().min(30).max(180).default(60),
});

const patchBookingSchema = z.object({
  bookingId: z.string().min(1),
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const city = req.nextUrl.searchParams.get("city")?.trim();

    const tutors = await prisma.tutorProfile.findMany({
      where: {
        ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
      },
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { ratingAvg: "desc" },
    });

    const bookings = await prisma.tutorBooking.findMany({
      where:
        session.roleCode === "HOME_TUTOR"
          ? { tutor: { userId: session.userId } }
          : { parentUserId: session.userId },
      include: {
        tutor: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { scheduledAt: "desc" },
    });

    return NextResponse.json({ tutors, bookings });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const data = bookSchema.parse(body);

    const tutor = await prisma.tutorProfile.findUnique({
      where: { id: data.tutorId },
    });
    if (!tutor) {
      throw new ApiError(404, "TUTOR_NOT_FOUND", "Tutor not found");
    }

    const amount = Math.round((tutor.hourlyRate * data.durationMins) / 60);

    const booking = await prisma.tutorBooking.create({
      data: {
        tutorId: tutor.id,
        parentUserId: session.userId,
        studentName: data.studentName,
        subject: data.subject,
        scheduledAt: new Date(data.scheduledAt),
        durationMins: data.durationMins,
        amount,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const data = patchBookingSchema.parse(body);

    const existing = await prisma.tutorBooking.findUnique({
      where: { id: data.bookingId },
      include: { tutor: true },
    });
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Booking not found");
    }
    if (
      existing.tutor.userId !== session.userId &&
      existing.parentUserId !== session.userId &&
      !session.isSuperAdmin
    ) {
      throw new ApiError(403, "FORBIDDEN", "Not authorized to update booking");
    }

    const booking = await prisma.tutorBooking.update({
      where: { id: existing.id },
      data: { status: data.status },
    });
    return NextResponse.json({ booking });
  } catch (error) {
    return handleApiError(error);
  }
}
