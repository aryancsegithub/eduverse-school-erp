import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { handleApiError } from "@/server/errors/api-error";

const demoRequestSchema = z.object({
  fullName: z.string().min(2).max(120),
  workEmail: z.string().email(),
  schoolName: z.string().min(2).max(160),
  phoneNumber: z.string().min(8).max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = demoRequestSchema.parse(body);

    const log = await prisma.auditLog.create({
      data: {
        action: "PUBLIC_DEMO_REQUEST",
        entityType: "DemoLead",
        metadata: {
          fullName: data.fullName,
          workEmail: data.workEmail,
          schoolName: data.schoolName,
          phoneNumber: data.phoneNumber,
          submittedAt: new Date().toISOString(),
        },
        ipAddress: req.headers.get("x-forwarded-for") ?? null,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        referenceId: log.id,
        message: "Thank you! Our school onboarding team will reach out shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
