import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { requireTenantSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET() {
  try {
    const session = await requireTenantSession();
    const schoolId = session.schoolId;

    const leaderboard = await prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      include: {
        user: { select: { fullName: true } },
        classLevel: { select: { name: true } },
        badges: true,
      },
      orderBy: { points: "desc" },
      take: 10,
    });

    const myStudent = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: {
        badges: true,
        examMarks: {
          include: {
            examSchedule: { include: { subject: true } },
          },
        },
        kidsProgress: true,
      },
    });

    // Verified subject-wise performance + deterministic weak-topic detection
    const subjectStats = (myStudent?.examMarks ?? []).map((m) => {
      const pct = Math.round((m.marksObtained / m.examSchedule.maxMarks) * 100);
      return {
        subject: m.examSchedule.subject.name,
        obtained: m.marksObtained,
        max: m.examSchedule.maxMarks,
        percentage: pct,
        needsFocus: pct < 60,
      };
    });

    return NextResponse.json({
      leaderboard: leaderboard.map((s, idx) => ({
        rank: idx + 1,
        id: s.id,
        name: s.user.fullName,
        className: s.classLevel.name,
        points: s.points,
        badgeCount: s.badges.length,
      })),
      myPoints: myStudent?.points ?? 0,
      myBadges: myStudent?.badges ?? [],
      subjectStats,
      kidsActivitiesCompleted: myStudent?.kidsProgress.length ?? 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
