import Link from "next/link";
import {
  Users,
  BookOpen,
  CalendarCheck,
  MonitorPlay,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function TeacherPortalPage() {
  const session = await requirePortalAccess(["TEACHER"]);
  const schoolId = session.schoolId!;

  const [assignments, studentCount, attendanceToday] = await Promise.all([
    prisma.assignment.findMany({
      where: { schoolId },
      include: { subject: true, section: { include: { classLevel: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
    prisma.attendanceRecord.count({ where: { schoolId } }),
  ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <Badge className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 mb-2">
              Faculty Workspace
            </Badge>
            <h2 className="text-2xl font-bold">Welcome, {session.fullName}</h2>
            <p className="text-sm text-emerald-100/80 mt-1">
              Manage class attendance, grade homework, launch Smart Classroom, or draft lessons with AI Copilot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/teacher/smart-classroom"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <MonitorPlay className="h-4 w-4" />
              Smart Classroom
            </Link>
            <Link
              href="/teacher/ai-copilot"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              AI Copilot
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">School Students</p>
                <p className="text-2xl font-bold mt-1">{studentCount}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Active Assignments</p>
                <p className="text-2xl font-bold mt-1">{assignments.length}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Attendance Logs</p>
                <p className="text-2xl font-bold mt-1">{attendanceToday}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CalendarCheck className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Homework & Assignments</CardTitle>
            <Link href="/teacher/assignments" className="text-xs text-blue-600 hover:underline">
              Manage & Grade →
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {assignments.map((a) => (
              <div key={a.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{a.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {a.section.classLevel.name} {a.section.name} · {a.subject.name} · Due{" "}
                    {new Date(a.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant="secondary">{a.maxMarks} Marks</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
