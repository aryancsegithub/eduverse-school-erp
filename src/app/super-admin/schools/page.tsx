import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SuperAdminSchoolsPage() {
  const session = await requirePortalAccess(["SUPER_ADMIN"]);
  const schools = await prisma.school.findMany({
    include: {
      subscriptions: { include: { plan: true }, take: 1 },
      _count: { select: { students: true, memberships: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Schools & Multi-Tenant Institutions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {schools.map((s) => (
            <Card key={s.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{s.name}</CardTitle>
                  <Badge variant={s.status === "ACTIVE" ? "success" : "warning"}>
                    {s.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1 text-slate-600 dark:text-slate-300">
                <p>Code: <strong>{s.code}</strong> · Board: {s.board}</p>
                <p>Location: {s.city ?? "N/A"}, {s.state ?? ""}</p>
                <p>Students: {s._count.students} · Members: {s._count.memberships}</p>
                <p>Plan: {s.subscriptions[0]?.plan.name ?? "None"}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
