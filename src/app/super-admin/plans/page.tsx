import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SuperAdminPlansPage() {
  const session = await requirePortalAccess(["SUPER_ADMIN"]);
  const plans = await prisma.subscriptionPlan.findMany({
    include: { _count: { select: { subscriptions: true } } },
    orderBy: { monthlyPrice: "asc" },
  });

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Subscription Plans & Feature Tiers</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{p.name}</CardTitle>
                  <Badge>{p._count.subscriptions} Schools</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-2xl font-bold">
                  ₹{p.monthlyPrice.toLocaleString("en-IN")}/mo
                </p>
                <p className="text-slate-500">{p.description}</p>
                <p>Max Students: {p.maxStudents.toLocaleString()}</p>
                <p>Monthly AI Token Quota: {p.aiTokenLimit.toLocaleString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
