import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ParentCommunicationPage() {
  const session = await requirePortalAccess(["PARENT"]);
  const schoolId = session.schoolId!;

  const [announcements, appointments] = await Promise.all([
    prisma.announcement.findMany({
      where: { schoolId },
      orderBy: { publishedAt: "desc" },
      take: 10,
    }),
    prisma.pTAppointment.findMany({
      where: { schoolId },
      include: {
        teacher: { include: { user: { select: { fullName: true } } } },
        student: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { scheduledAt: "asc" },
    }),
  ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">School Announcements & PTM Schedule</h2>
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Announcements</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {announcements.map((a) => (
                <div key={a.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <p className="font-semibold text-sm">{a.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{a.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Parent-Teacher Appointments ({appointments.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {appointments.length === 0 ? (
                <p className="text-slate-500">No upcoming PTM appointments scheduled.</p>
              ) : (
                appointments.map((apt) => (
                  <div key={apt.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="font-semibold">{apt.teacher.user.fullName}</p>
                    <p className="text-xs text-slate-500">
                      Student: {apt.student.user.fullName} · {new Date(apt.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
