import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const cert = await prisma.certificate.findUnique({
    where: { verificationCode: code },
    include: {
      school: { select: { name: true, code: true } },
    },
  });

  if (!cert) {
    return NextResponse.json({ valid: false }, { status: 404 });
  }

  return NextResponse.json({
    valid: true,
    certificateNo: cert.certificateNo,
    type: cert.type,
    schoolName: cert.school.name,
    issuedAt: cert.issuedAt,
  });
}
