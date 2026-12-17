import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { handleApiError } from "@/server/errors/api-error";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (q.length < 2 || !session.schoolId) {
      return NextResponse.json({
        students: [],
        teachers: [],
        assignments: [],
        exams: [],
        documents: [],
      });
    }

    const canReadStudents = session.permissions.includes("students:read");
    const canReadStaff = session.permissions.includes("staff:read");
    const canReadAcademics = session.permissions.includes("academics:read");
    const canReadExams = session.permissions.includes("exams:read");

    const [students, teachers, assignments, exams, documents] = await Promise.all([
      canReadStudents
        ? prisma.student.findMany({
            where: {
              schoolId: session.schoolId,
              OR: [
                { admissionNo: { contains: q, mode: "insensitive" } },
                { user: { fullName: { contains: q, mode: "insensitive" } } },
              ],
            },
            include: {
              user: { select: { fullName: true } },
              classLevel: { select: { name: true } },
            },
            take: 5,
          })
        : [],
      canReadStaff
        ? prisma.teacherProfile.findMany({
            where: {
              schoolId: session.schoolId,
              user: { fullName: { contains: q, mode: "insensitive" } },
            },
            include: { user: { select: { fullName: true } } },
            take: 5,
          })
        : [],
      canReadAcademics
        ? prisma.assignment.findMany({
            where: {
              schoolId: session.schoolId,
              title: { contains: q, mode: "insensitive" },
            },
            include: { subject: { select: { name: true } } },
            take: 5,
          })
        : [],
      canReadExams
        ? prisma.examination.findMany({
            where: {
              schoolId: session.schoolId,
              name: { contains: q, mode: "insensitive" },
            },
            take: 5,
          })
        : [],
      canReadAcademics
        ? prisma.aIDocument.findMany({
            where: {
              OR: [{ schoolId: session.schoolId }, { schoolId: null }],
              title: { contains: q, mode: "insensitive" },
            },
            take: 5,
          })
        : [],
    ]);

    return NextResponse.json({
      students: students.map((s) => ({
        id: s.id,
        title: s.user.fullName,
        subtitle: `${s.admissionNo} · ${s.classLevel.name}`,
        href: "/admin/students",
      })),
      teachers: teachers.map((t) => ({
        id: t.id,
        title: t.user.fullName,
        subtitle: t.specialization ?? "Faculty",
        href: "/admin",
      })),
      assignments: assignments.map((a) => ({
        id: a.id,
        title: a.title,
        subtitle: a.subject.name,
        href: session.roleCode === "STUDENT" ? "/student/academics" : "/teacher/assignments",
      })),
      exams: exams.map((e) => ({
        id: e.id,
        title: e.name,
        subtitle: e.isPublished ? "Published" : "Scheduled",
        href: session.roleCode === "STUDENT" ? "/student/academics" : "/teacher/exams",
      })),
      documents: documents.map((d) => ({
        id: d.id,
        title: d.title,
        subtitle: "Syllabus RAG Document",
        href: session.roleCode === "STUDENT" ? "/student/ai-tutor" : "/teacher/ai-copilot",
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
