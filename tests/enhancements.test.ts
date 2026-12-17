import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/server/db/prisma";

describe("Master Enhancements: Preferences, Notifications, Calendar & Gamification", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("supports User.preferences JSON persistence and locale", async () => {
    const demoUser = await prisma.user.findUnique({
      where: { email: "principal@sunrise.eduverse.ai" },
      select: { id: true, locale: true, preferences: true },
    });
    expect(demoUser).not.toBeNull();
    expect(demoUser!.locale).toBe("en");
    expect(demoUser!.preferences).toBeDefined();
  });

  it("queries school calendar events and student gamification points cleanly", async () => {
    const sunrise = await prisma.school.findUnique({
      where: { slug: "sunrise-valley" },
    });
    expect(sunrise).not.toBeNull();

    const [assignments, students] = await Promise.all([
      prisma.assignment.findMany({ where: { schoolId: sunrise!.id } }),
      prisma.student.findMany({
        where: { schoolId: sunrise!.id },
        orderBy: { points: "desc" },
      }),
    ]);

    expect(assignments.length).toBeGreaterThanOrEqual(1);
    expect(students.length).toBeGreaterThanOrEqual(2);
    expect(students[0]!.points).toBeGreaterThanOrEqual(students[1]!.points);
  });
});
