"use client";

import React from "react";
import Link from "next/link";
import { Building2, BookOpen, Users, GraduationCap, ArrowRight } from "lucide-react";

const SOLUTIONS = [
  {
    audience: "Schools",
    icon: Building2,
    bg: "bg-[#EAF2FF]",
    accent: "text-[#1769E8]",
    border: "border-[#1769E8]/25",
    benefit: "Unify administration, finance, academics & Principal AI.",
    recommended: "Eduverse AI ERP + AI Master + AI Labs",
  },
  {
    audience: "Teachers",
    icon: BookOpen,
    bg: "bg-[#EAF9EC]",
    accent: "text-[#00B52E]",
    border: "border-[#00B52E]/25",
    benefit: "Cut grading & lesson prep time with AI Copilot & Smart Board.",
    recommended: "Eduverse AI Master + AI Labs",
  },
  {
    audience: "Parents",
    icon: Users,
    bg: "bg-[#FFF0E5]",
    accent: "text-[#FF7000]",
    border: "border-[#FF7000]/25",
    benefit: "Real-time attendance, fee receipts, Parent AI & Home Tutors.",
    recommended: "Parent Portal + AI Tutor + Kids Tutor",
  },
  {
    audience: "Students",
    icon: GraduationCap,
    bg: "bg-[#F4E9FF]",
    accent: "text-[#8425EA]",
    border: "border-[#8425EA]/25",
    benefit: "24/7 syllabus-grounded AI Tutor & interactive science labs.",
    recommended: "Eduverse AI Tutor + AI Labs + Kids Studio",
  },
];

export function SolutionsSection() {
  return (
    <section id="solutions" className="py-20 px-4 sm:px-6 bg-[#F7F8FA] dark:bg-slate-950">
      <div className="max-w-[1320px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-white text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3 shadow-sm">
            Role-Specific Solutions
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
            Tailored Value for Every Member of Your Community
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SOLUTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.audience}
                className={`rounded-[22px] border ${s.border} ${s.bg} p-6 flex flex-col justify-between hover:-translate-y-1 transition-transform`}
              >
                <div className="space-y-3">
                  <div className={`h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-sm ${s.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className={`text-xl font-extrabold ${s.accent}`}>{s.audience}</h3>
                  <p className="text-sm text-slate-700 font-medium leading-relaxed">{s.benefit}</p>
                  <p className="text-xs text-slate-600 pt-1">
                    <strong>Recommended:</strong> {s.recommended}
                  </p>
                </div>
                <Link
                  href="/login"
                  className={`mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold ${s.accent} hover:underline`}
                >
                  Explore More <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
