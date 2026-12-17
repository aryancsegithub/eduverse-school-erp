import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SuperAdminPage() {
  const session = await requirePortalAccess(["SUPER_ADMIN"]);

  const [schoolCount, userCount, schools, recentAudit] = await Promise.all([
    prisma.school.count(),
    prisma.user.count(),
    prisma.school.findMany({
      include: {
        subscriptions: { include: { plan: true }, take: 1 },
        _count: { select: { students: true, memberships: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.auditLog.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { fullName: true, email: true } } },
    }),
  ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Registered Schools</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{schoolCount}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Platform Users</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{userCount}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Active Tenants</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">
              {schools.filter((s) => s.status === "ACTIVE").length}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">System Health</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="success">PostgreSQL Connected</Badge>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tenant Institutions</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                  <th className="py-2 pr-4">School</th>
                  <th className="py-2 pr-4">Code / Board</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Students</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-2.5 pr-4 font-medium">{s.name}</td>
                    <td className="py-2.5 pr-4">{s.code} · {s.board}</td>
                    <td className="py-2.5 pr-4">{s.subscriptions[0]?.plan.name ?? "None"}</td>
                    <td className="py-2.5 pr-4">{s._count.students}</td>
                    <td className="py-2.5">
                      <Badge variant={s.status === "ACTIVE" ? "success" : "warning"}>
                        {s.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Platform Audit Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {recentAudit.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60"
              >
                <span>
                  <strong>{log.action}</strong> on {log.entityType} by{" "}
                  {log.user?.fullName ?? "System"}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
