"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  BookOpen,
  GraduationCap,
  Users,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { getPortalHomePath } from "@/lib/utils";

const DEMO_PORTALS = [
  {
    role: "PRINCIPAL",
    label: "Principal Portal",
    sub: "School ERP, Finance & Principal AI",
    icon: Building2,
    bg: "bg-[#EAF2FF] border-[#1769E8]/25 text-[#1769E8]",
  },
  {
    role: "TEACHER",
    label: "Staff / Teacher Portal",
    sub: "Attendance, Grading & Smart Board",
    icon: BookOpen,
    bg: "bg-[#EAF9EC] border-[#00B52E]/25 text-[#00B52E]",
  },
  {
    role: "STUDENT",
    label: "Student Portal",
    sub: "AI Tutor, AI Labs & Kids Studio",
    icon: GraduationCap,
    bg: "bg-[#F4E9FF] border-[#8425EA]/25 text-[#8425EA]",
  },
  {
    role: "PARENT",
    label: "Parent Portal",
    sub: "Child Progress, Fees & Home Tutors",
    icon: Users,
    bg: "bg-[#FFF0E5] border-[#FF7000]/25 text-[#FF7000]",
  },
] as const;

const BENEFITS = [
  {
    role: "Principal",
    color: "border-t-[#1769E8]",
    items: ["AI Dashboard", "Financial Intelligence", "Smart Decision Support", "Alerts and Reminders"],
  },
  {
    role: "Teacher",
    color: "border-t-[#00B52E]",
    items: ["AI Assessment", "Lesson Planning", "Live Classroom Tools", "Student Performance Insights"],
  },
  {
    role: "Student",
    color: "border-t-[#8425EA]",
    items: ["AI Tutoring", "Live Learning", "Assessment Tracking", "Personalized Learning"],
  },
  {
    role: "Parent",
    color: "border-t-[#FF7000]",
    items: ["Progress Tracking", "Fee Management", "School Communication", "Attendance Updates"],
  },
];

export function LiveDemoAndBenefits() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const launchDemo = async (role: string) => {
    setLoadingRole(role);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(getPortalHomePath(data.user.roleCode));
        router.refresh();
      }
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <>
      {/* Live Demo Entry Point */}
      <section id="live-demo" className="py-20 px-4 sm:px-6 bg-[#EDF4FF] dark:bg-slate-950">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="inline-block rounded-full bg-white text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm">
              Pre-Signed-In · Safe Demo Data · Real Workflows
            </span>
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
              Don&apos;t just read about it. Click around inside it.
            </h2>
            <p className="text-sm text-slate-600">
              Launch pre-signed-in portals for Sunrise Valley Public School (Demo) backed by live PostgreSQL data.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEMO_PORTALS.map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.role}
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => launchDemo(d.role)}
                  className={`rounded-2xl border p-6 text-left bg-white hover:shadow-lg transition-all cursor-pointer disabled:opacity-60`}
                >
                  <div className={`h-12 w-12 rounded-full border flex items-center justify-center mb-4 ${d.bg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{d.label}</h3>
                  <p className="text-xs text-slate-500 mt-1">{d.sub}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1769E8]">
                    {loadingRole === d.role ? "Launching..." : "Open Dashboard"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role-Specific Benefits */}
      <section className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-900">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
              Measurable Benefits for Every Role
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((b) => (
              <div
                key={b.role}
                className={`rounded-2xl border border-slate-200 border-t-4 ${b.color} bg-[#F7F8FA] p-6 space-y-4`}
              >
                <h3 className="text-lg font-extrabold text-slate-900">{b.role}</h3>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {b.items.map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#00B52E] shrink-0" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
