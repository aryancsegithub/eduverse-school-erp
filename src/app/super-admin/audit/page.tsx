import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SuperAdminAuditPage() {
  const session = await requirePortalAccess(["SUPER_ADMIN"]);
  const [logs, aiUsage] = await Promise.all([
    prisma.auditLog.findMany({
      take: 30,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { fullName: true } }, school: { select: { name: true } } },
    }),
    prisma.aIUsage.aggregate({
      _sum: { promptTokens: true, completionTokens: true, estimatedCostUsd: true },
      _count: true,
    }),
  ]);

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Platform Audit Logs & AI Usage</h2>
        <Card>
          <CardHeader><CardTitle>AI Metering Summary</CardTitle></CardHeader>
          <CardContent className="text-sm flex flex-wrap gap-6">
            <span>Total Requests: <strong>{aiUsage._count}</strong></span>
            <span>Prompt Tokens: <strong>{aiUsage._sum.promptTokens ?? 0}</strong></span>
            <span>Completion Tokens: <strong>{aiUsage._sum.completionTokens ?? 0}</strong></span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent Audit Events</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {logs.map((l) => (
              <div key={l.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span>
                  <strong>{l.action}</strong> ({l.entityType}) · {l.user?.fullName ?? "System"} ·{" "}
                  {l.school?.name ?? "Global"}
                </span>
                <span className="text-xs text-slate-500">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
