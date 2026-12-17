"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

const PLANS = [
  {
    name: "Essential",
    tag: "Core School ERP",
    demoPriceMonthly: "Configurable Demo Tier",
    desc: "Ideal for schools starting digital operations with unified student records.",
    included: ["Eduverse AI ERP (Core)"],
    features: [
      "Admissions & Student Information System",
      "Daily & Class-wise Attendance",
      "Fee Invoicing & Receipt Generation",
      "Parent & Teacher Portals",
    ],
    cta: "Get Started",
    href: "/register",
    highlight: false,
  },
  {
    name: "Smart School",
    tag: "ERP + Classroom",
    demoPriceMonthly: "Configurable Demo Tier",
    desc: "Adds LMS, Examinations, and AI Smart Classroom for faculty.",
    included: ["Eduverse AI ERP", "Eduverse AI Master"],
    features: [
      "Everything in Essential",
      "Timetable, Homework & Grading",
      "Examinations & Report Cards",
      "AI Smart Whiteboard & Teacher Copilot",
    ],
    cta: "Get Started",
    href: "/register",
    highlight: false,
  },
  {
    name: "Complete Campus",
    tag: "Most Popular · Full 5-Product Suite",
    demoPriceMonthly: "Configurable Demo Tier",
    desc: "All 5 EDUVERSE AI products for school and home learning.",
    included: ["AI ERP", "AI Master", "AI Labs", "AI Tutor", "AI Kids Tutor"],
    features: [
      "Everything in Smart School",
      "RAG AI Tutor & Principal AI Assistant",
      "Interactive AI Virtual Science Labs",
      "AI Kids Studio (Ages 3–8) + Analytics",
    ],
    cta: "Get Started",
    href: "/register",
    highlight: true,
  },
  {
    name: "Enterprise",
    tag: "Multi-Branch & Custom",
    demoPriceMonthly: "Custom Institutional Quote",
    desc: "For school chains requiring dedicated SLAs and custom integrations.",
    included: ["All 5 Products", "Super Admin Console"],
    features: [
      "Multi-School Super Admin Portal",
      "Custom S3, Biometric & GPS Adapters",
      "Dedicated Onboarding & Training",
      "Custom Token & Usage Quotas",
    ],
    cta: "Contact Sales",
    href: "#book-demo",
    highlight: false,
  },
];

export function PricingSection() {
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-950">
      <div className="max-w-[1320px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="inline-block rounded-full bg-[#EAF2FF] text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider">
            Flexible Plans
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900 dark:text-white">
            Plans Tailored to Every Campus Size
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Configurable institutional licensing—choose the exact EDUVERSE AI products your school needs.
          </p>

          <div className="inline-flex items-center rounded-full bg-[#F7F8FA] p-1 border border-slate-200 mt-2">
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                billing === "annual" ? "bg-[#1769E8] text-white" : "text-slate-600"
              }`}
            >
              Annual Cycle
            </button>
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                billing === "monthly" ? "bg-[#1769E8] text-white" : "text-slate-600"
              }`}
            >
              Monthly Cycle
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-[22px] p-6 flex flex-col justify-between border transition-all ${
                plan.highlight
                  ? "border-[#1769E8] bg-[#EDF4FF]/60 shadow-xl shadow-[#1769E8]/10 ring-2 ring-[#1769E8]/20"
                  : "border-slate-200 bg-white hover:shadow-md"
              }`}
            >
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1769E8]">
                    {plan.tag}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{plan.name}</h3>
                  <p className="text-xs font-bold text-slate-500 mt-1">
                    {plan.demoPriceMonthly} ({billing})
                  </p>
                  <p className="text-sm text-slate-600 mt-2">{plan.desc}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {plan.included.map((inc) => (
                    <span
                      key={inc}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700"
                    >
                      {inc}
                    </span>
                  ))}
                </div>

                <ul className="space-y-2 text-sm text-slate-700 pt-2 border-t border-slate-200/70">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#00B52E] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <Link
                  href={plan.href}
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    plan.highlight
                      ? "bg-[#1769E8] hover:bg-[#0754C9] text-white"
                      : "bg-[#F7F8FA] hover:bg-[#EAF2FF] text-slate-900 hover:text-[#1769E8]"
                  }`}
                >
                  {plan.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* What Each Plan Includes Matrix */}
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 bg-[#F7F8FA]">
            <h3 className="text-base font-extrabold text-slate-900">What Each Plan Includes</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-3 px-6">Product / Module</th>
                <th className="py-3 px-4 text-center">Essential</th>
                <th className="py-3 px-4 text-center">Smart School</th>
                <th className="py-3 px-4 text-center text-[#1769E8]">Complete Campus</th>
                <th className="py-3 px-4 text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold">
              {[
                { name: "Eduverse ERP (Admissions, SIS, Fees, Attendance)", vals: [true, true, true, true] },
                { name: "Eduverse Master (Smart Classroom & Teacher Copilot)", vals: [false, true, true, true] },
                { name: "Eduverse Labs (Virtual Science Simulations)", vals: [false, false, true, true] },
                { name: "Eduverse Tutor (24/7 Syllabus RAG Tutor)", vals: [false, false, true, true] },
                { name: "Eduverse Kids (Ages 3–8 FLN Studio)", vals: [false, false, true, true] },
                { name: "Multi-Branch Super Admin & Custom Integrations", vals: [false, false, false, true] },
              ].map((row) => (
                <tr key={row.name}>
                  <td className="py-3.5 px-6 text-slate-800">{row.name}</td>
                  {row.vals.map((ok, idx) => (
                    <td key={idx} className="py-3.5 px-4 text-center">
                      {ok ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF9EC] text-[#00B52E]">
                          Included
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
