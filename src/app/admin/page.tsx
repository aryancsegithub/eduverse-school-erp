import Link from "next/link";
import {
  Users,
  GraduationCap,
  IndianRupee,
  UserPlus,
  Sparkles,
  CalendarCheck,
  ArrowUpRight,
  Megaphone,
} from "lucide-react";
import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AttendanceTrendChart,
  FinanceCollectionChart,
} from "@/components/charts/dashboard-charts";

export default async function SchoolAdminPage() {
  const session = await requirePortalAccess([
    "PRINCIPAL",
    "SCHOOL_ADMIN",
    "STAFF",
    "ACCOUNTANT",
    "LIBRARIAN",
  ]);

  const schoolId = session.schoolId!;
  const [
    studentCount,
    teacherCount,
    pendingAdmissions,
    invoiceAgg,
    presentCount,
    absentCount,
    announcements,
  ] = await Promise.all([
    prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
    prisma.teacherProfile.count({ where: { schoolId } }),
    prisma.admissionApplication.count({
      where: { schoolId, status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    }),
    prisma.feeInvoice.aggregate({
      where: { schoolId },
      _sum: { totalAmount: true, paidAmount: true },
    }),
    prisma.attendanceRecord.count({ where: { schoolId, status: "PRESENT" } }),
    prisma.attendanceRecord.count({ where: { schoolId, status: "ABSENT" } }),
    prisma.announcement.findMany({
      where: { schoolId },
      orderBy: { publishedAt: "desc" },
      take: 4,
    }),
  ]);

  const totalBilled = invoiceAgg._sum.totalAmount ?? 0;
  const totalCollected = invoiceAgg._sum.paidAmount ?? 0;
  const outstanding = totalBilled - totalCollected;

  const attendanceChartData = [
    { label: "Recorded", present: presentCount, absent: absentCount },
    { label: "Active Capacity", present: studentCount, absent: 0 },
  ];

  const financeChartData = [
    { label: "Current Term", billed: totalBilled, collected: totalCollected },
  ];

  const kpis = [
    {
      label: "Active Students",
      value: String(studentCount),
      icon: GraduationCap,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950",
      href: "/admin/students",
    },
    {
      label: "Faculty & Teachers",
      value: String(teacherCount),
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950",
      href: "/admin/academics",
    },
    {
      label: "Pending Admissions",
      value: String(pendingAdmissions),
      icon: UserPlus,
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950",
      href: "/admin/admissions",
    },
    {
      label: "Outstanding Fees",
      value: `₹${outstanding.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "text-violet-600 bg-violet-50 dark:bg-violet-950",
      href: "/admin/finance",
    },
  ];

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <Badge className="bg-blue-500/20 text-blue-200 border border-blue-400/30 mb-2">
              Principal Command Center
            </Badge>
            <h2 className="text-2xl font-bold">Welcome back, {session.fullName}</h2>
            <p className="text-sm text-slate-300 mt-1">
              Live metrics from {session.schoolName} — ask Principal AI for instant executive insights.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/attendance"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <CalendarCheck className="h-4 w-4" />
              Attendance
            </Link>
            <Link
              href="/admin/analytics"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium inline-flex items-center gap-2 shadow-md transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Ask Principal AI
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <Link key={k.label} href={k.href}>
                <Card className="hover:border-blue-500/60 hover:shadow-md transition-all">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{k.label}</p>
                      <p className="text-2xl font-bold mt-1">{k.value}</p>
                    </div>
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${k.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Interactive Recharts Visualizations */}
        <div className="grid lg:grid-cols-2 gap-6">
          <AttendanceTrendChart data={attendanceChartData} />
          <FinanceCollectionChart data={financeChartData} />
        </div>

        {/* Announcements */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Megaphone className="h-4 w-4 text-blue-600" />
              Recent School Announcements
            </CardTitle>
            <Link href="/admin/operations" className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1">
              Campus Ops <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-3">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800"
              >
                <p className="font-semibold text-sm">{a.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {a.body}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
