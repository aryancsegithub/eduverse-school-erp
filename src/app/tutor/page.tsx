import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function TutorPortalPage() {
  const session = await requirePortalAccess(["HOME_TUTOR"]);

  const profile = await prisma.tutorProfile.findUnique({
    where: { userId: session.userId },
    include: { bookings: { orderBy: { scheduledAt: "desc" }, take: 5 } },
  });

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={profile?.isVerified ? "success" : "warning"}>
                {profile?.isVerified ? "Verified Tutor" : "Pending Verification"}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Hourly Rate</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">
              ₹{profile?.hourlyRate ?? 0}/hr
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-slate-500">Rating</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">
              {profile?.ratingAvg ?? 0} ★ ({profile?.reviewCount ?? 0})
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profile Bio & Expertise</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            {profile?.bio}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
