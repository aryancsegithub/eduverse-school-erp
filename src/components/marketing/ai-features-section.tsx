"use client";

import React, { useState } from "react";
import {
  Sparkles,
  BookOpen,
  UserPlus,
  CalendarCheck,
  IndianRupee,
  Megaphone,
  Bus,
  Users,
  BarChart3,
  ChevronDown,
} from "lucide-react";

const FEATURE_CATEGORIES = [
  {
    title: "Flagship AI Solutions",
    count: 6,
    icon: Sparkles,
    color: "text-[#8425EA] bg-[#F4E9FF]",
    items: [
      "Syllabus-Grounded RAG AI Tutor with citations",
      "Principal AI Assistant over live SQL metrics",
      "Teacher AI Copilot for lesson plans & papers",
      "Parent AI Assistant for child summaries",
      "AI Smart Classroom whiteboard & polls",
      "Interactive AI Virtual Science Labs",
    ],
  },
  {
    title: "Academics and Learning",
    count: 8,
    icon: BookOpen,
    color: "text-[#1769E8] bg-[#EAF2FF]",
    items: [
      "Academic Years, Classes, Sections & Subjects",
      "Weekly Timetable Builder",
      "Curriculum & Lesson Planning",
      "Homework & Assignment Submissions",
      "Question Bank & Exam Scheduling",
      "Automated Report Card Publishing",
    ],
  },
  {
    title: "Admissions and Certificates",
    count: 6,
    icon: UserPlus,
    color: "text-[#00B52E] bg-[#EAF9EC]",
    items: [
      "Online Admission Enquiries & Tracking",
      "One-Click Approval to Student Enrollment",
      "Automatic Admission Number Generation",
      "CSV Bulk Import with Duplicate Detection",
      "Digital Student ID Cards",
      "QR-Verified Bonafide & Transfer Certificates",
    ],
  },
  {
    title: "Attendance and Discipline",
    count: 5,
    icon: CalendarCheck,
    color: "text-[#00BDD6] bg-[#E4F9FC]",
    items: [
      "Daily Class-Wise Attendance Marking",
      "QR & Biometric Attendance Adapters",
      "Student & Staff Leave Request Workflow",
      "Real-Time Parent Attendance Visibility",
      "Early-Warning Absence Flags",
    ],
  },
  {
    title: "Finance and Fees",
    count: 7,
    icon: IndianRupee,
    color: "text-[#FF7000] bg-[#FFF0E5]",
    items: [
      "Fee Categories & Class Fee Structures",
      "Transactional Fee Invoice Generation",
      "Verified Razorpay, Stripe & Cash Payments",
      "Instant Digital Fee Receipts",
      "Discounts, Fines & Expense Tracking",
    ],
  },
  {
    title: "Communication and Community",
    count: 5,
    icon: Megaphone,
    color: "text-[#1769E8] bg-[#EAF2FF]",
    items: [
      "School-Wide Role-Targeted Announcements",
      "Parent-Teacher Direct Messaging",
      "Parent-Teacher Appointment (PTM) Scheduling",
      "Email, SMS & WhatsApp Adapters",
    ],
  },
  {
    title: "Operations and Facilities",
    count: 6,
    icon: Bus,
    color: "text-[#00B52E] bg-[#EAF9EC]",
    items: [
      "Transport Vehicles & Route Management",
      "Library Book Catalog & Issue/Return",
      "Inventory & Asset Tracking",
      "QR Visitor Pass Management",
      "Medical Room, Events & Support Tickets",
    ],
  },
  {
    title: "HR and Staff",
    count: 5,
    icon: Users,
    color: "text-[#8425EA] bg-[#F4E9FF]",
    items: [
      "Teacher & Staff Directory",
      "Employee Codes & Qualifications",
      "Monthly Payroll Runs & Salary Slips",
      "Department & Duty Allocation",
    ],
  },
  {
    title: "Reports and Analytics",
    count: 6,
    icon: BarChart3,
    color: "text-[#00BDD6] bg-[#E4F9FC]",
    items: [
      "Attendance Trend & Fee Collection Charts",
      "At-Risk Student Early-Warning Indicators",
      "AI Token & Usage Metering",
      "Platform-Wide Audit Logs",
    ],
  },
];

export function AIFeaturesSection() {
  const [expanded, setExpanded] = useState<string | null>("Flagship AI Solutions");

  return (
    <section id="ai-features" className="py-20 px-4 sm:px-6 bg-[#EDF4FF] dark:bg-slate-900">
      <div className="max-w-[1320px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-white text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3 shadow-sm">
            55+ Modules · 9 Categories
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
            Comprehensive AI &amp; School ERP Capabilities
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Click any category below to inspect the functional modules included in EDUVERSE AI.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isOpen = expanded === cat.title;
            return (
              <div
                key={cat.title}
                className="rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : cat.title)}
                  className="w-full p-5 flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 ${cat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{cat.title}</h3>
                      <p className="text-xs font-semibold text-slate-500">
                        {cat.count} Core Capabilities
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180 text-[#1769E8]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-2">
                    {cat.items.map((item) => (
                      <div
                        key={item}
                        className="text-xs font-medium text-slate-700 bg-[#F7F8FA] px-3 py-2 rounded-lg"
                      >
                        • {item}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
