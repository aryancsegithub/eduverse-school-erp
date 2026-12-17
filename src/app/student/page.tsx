import Link from "next/link";
import {
  Sparkles,
  FlaskConical,
  Baby,
  BookOpen,
  Award,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function StudentPortalPage() {
  const session = await requirePortalAccess(["STUDENT"]);
  const schoolId = session.schoolId!;

  const student = await prisma.student.findUnique({
    where: { userId: session.userId },
    include: { classLevel: true, section: true },
  });

  const [assignments, labs] = await Promise.all([
    student
      ? prisma.assignment.findMany({
          where: { schoolId, sectionId: student.sectionId },
          include: { subject: true },
          take: 5,
        })
      : [],
    prisma.virtualLabExperiment.findMany({ take: 3 }),
  ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        {/* Hero Card */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <Badge className="bg-white/20 text-white border-0 mb-2">
              {student ? `${student.classLevel.name} · Section ${student.section.name}` : "Student"}
            </Badge>
            <h2 className="text-2xl font-bold">Ready to learn, {session.fullName}?</h2>
            <p className="text-sm text-blue-100 mt-1">
              You have {assignments.length} active homework item(s) and {student?.points ?? 0} learning points.
            </p>
          </div>
          <Link
            href="/student/ai-tutor"
            className="px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm inline-flex items-center gap-2 shadow hover:bg-blue-50 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            Open AI Tutor
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* KPI & Quick Launch */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Class & Section</p>
                <p className="text-xl font-bold mt-1">
                  {student ? `${student.classLevel.name} - ${student.section.name}` : "N/A"}
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <GraduationCap className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Learning Points</p>
                <p className="text-xl font-bold mt-1">{student?.points ?? 0} pts</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Link href="/student/labs">
            <Card className="hover:border-emerald-500 transition-colors h-full">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">AI Science Labs</p>
                  <p className="text-base font-bold mt-1">{labs.length} Simulations</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FlaskConical className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/student/kids">
            <Card className="hover:border-pink-500 transition-colors h-full">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">AI Kids Studio</p>
                  <p className="text-base font-bold mt-1">Tracing & Phonics</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
                  <Baby className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-blue-600" />
                Upcoming Homework
              </CardTitle>
              <Link href="/student/academics" className="text-xs text-blue-600 hover:underline">
                Submit Online →
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {assignments.map((a) => (
                <div key={a.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">{a.title}</p>
                    <Badge variant="secondary">{a.subject.name}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Max Marks: {a.maxMarks} · Due {new Date(a.dueDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <FlaskConical className="h-4 w-4 text-emerald-600" />
                Virtual Science Labs
              </CardTitle>
              <Link href="/student/labs" className="text-xs text-blue-600 hover:underline">
                Launch Lab →
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {labs.map((lab) => (
                <div key={lab.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                  <p className="font-semibold text-sm">{lab.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {lab.subject} · {lab.classLevel}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
