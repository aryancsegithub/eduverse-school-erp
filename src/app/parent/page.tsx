import Link from "next/link";
import { Sparkles, CreditCard, Briefcase, GraduationCap, ArrowRight } from "lucide-react";
import { prisma } from "@/server/db/prisma";
import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ParentPortalPage() {
  const session = await requirePortalAccess(["PARENT"]);

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: session.userId },
    include: {
      childrenLinks: {
        include: {
          student: {
            include: {
              user: true,
              classLevel: true,
              section: true,
              feeInvoices: { where: { status: { in: ["UNPAID", "PARTIAL"] } } },
            },
          },
        },
      },
    },
  });

  const children = parent?.childrenLinks.map((l) => l.student) ?? [];

  return (
    <PortalShell user={session}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <Badge className="bg-white/20 text-white border-0 mb-2">
              Family & Guardian Portal
            </Badge>
            <h2 className="text-2xl font-bold">Welcome, {session.fullName}</h2>
            <p className="text-sm text-amber-100 mt-1">
              Monitor {children.length} linked child(ren), pay school fees, or book a verified Home Tutor.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/parent/tutors"
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Briefcase className="h-4 w-4" />
              Find Home Tutor
            </Link>
            <Link
              href="/parent/ai-assistant"
              className="px-4 py-2 rounded-xl bg-white text-orange-700 font-semibold text-sm inline-flex items-center gap-2 shadow hover:bg-orange-50 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Parent AI
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <h3 className="text-lg font-bold">My Children ({children.length})</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {children.map((child) => {
            const due = child.feeInvoices.reduce(
              (acc, inv) => acc + (inv.totalAmount - inv.paidAmount),
              0
            );
            return (
              <Card key={child.id} className="hover:border-blue-400 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{child.user.fullName}</CardTitle>
                      <p className="text-xs text-slate-500">
                        {child.classLevel.name} · Section {child.section.name}
                      </p>
                    </div>
                  </div>
                  <Badge variant={due > 0 ? "warning" : "success"}>
                    {due > 0 ? `₹${due.toLocaleString("en-IN")} Due` : "Fees Clear"}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Admission No: <strong className="text-slate-700 dark:text-slate-300">{child.admissionNo}</strong></span>
                    <span>Points: <strong className="text-slate-700 dark:text-slate-300">{child.points} pts</strong></span>
                  </div>
                  <Link
                    href="/parent/fees"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    View Invoices & Receipts →
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}
