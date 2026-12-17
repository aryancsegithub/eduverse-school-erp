"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Building2,
  MonitorPlay,
  FlaskConical,
  BrainCircuit,
  Baby,
  Home,
  ArrowRight,
} from "lucide-react";

interface ProductCardData {
  name: string;
  titleColor: string;
  bgColor: string;
  borderColor: string;
  shadowColor: string;
  badgeBg: string;
  btnBg: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  usedBy: string;
  paidBy: string;
  mockupLines: string[];
  href: string;
}

const SCHOOL_PRODUCTS: ProductCardData[] = [
  {
    name: "Eduverse ERP",
    titleColor: "text-[#1769E8]",
    bgColor: "bg-[#EAF2FF]",
    borderColor: "border-[#1769E8]/25",
    shadowColor: "shadow-[#1769E8]/10",
    badgeBg: "bg-[#1769E8]",
    btnBg: "bg-[#1769E8] hover:bg-[#0754C9]",
    icon: Building2,
    description:
      "Complete 55+ module School ERP & SIS covering admissions, attendance, exams, fees, transport & Principal AI.",
    usedBy: "Principals, Admins & Staff",
    paidBy: "Paid by the school",
    mockupLines: ["Attendance: 96.4%", "Fees Collected: ₹42.8L", "Pending Admissions: 12"],
    href: "/login",
  },
  {
    name: "Eduverse Master",
    titleColor: "text-[#00B52E]",
    bgColor: "bg-[#EAF9EC]",
    borderColor: "border-[#00B52E]/25",
    shadowColor: "shadow-[#00B52E]/10",
    badgeBg: "bg-[#00B52E]",
    btnBg: "bg-[#00B52E] hover:bg-[#009926]",
    icon: MonitorPlay,
    description:
      "AI Smart Classroom & Teacher Copilot with HTML5 interactive whiteboard, live polls, lesson plans & grading.",
    usedBy: "Teachers & Classrooms",
    paidBy: "Paid by the school",
    mockupLines: ["Live Smart Whiteboard", "Real-Time Poll: 92% Got It", "AI Lesson Plan Ready"],
    href: "/login",
  },
  {
    name: "Eduverse Labs",
    titleColor: "text-[#00BDD6]",
    bgColor: "bg-[#E4F9FC]",
    borderColor: "border-[#00BDD6]/25",
    shadowColor: "shadow-[#00BDD6]/10",
    badgeBg: "bg-[#00BDD6]",
    btnBg: "bg-[#00BDD6] hover:bg-[#00a3b8]",
    icon: FlaskConical,
    description:
      "Interactive NCERT Physics, Chemistry & Biology virtual science simulations with observation tables & grading.",
    usedBy: "Students & Science Faculty",
    paidBy: "Paid by the school",
    mockupLines: ["Ohm's Law: V = 6V · I = 0.6A", "pH Titration: pH 7.0", "Lab Report Submitted"],
    href: "/login",
  },
];

const HOME_PRODUCTS: ProductCardData[] = [
  {
    name: "Eduverse Tutor",
    titleColor: "text-[#8425EA]",
    bgColor: "bg-[#F4E9FF]",
    borderColor: "border-[#8425EA]/25",
    shadowColor: "shadow-[#8425EA]/10",
    badgeBg: "bg-[#8425EA]",
    btnBg: "bg-[#8425EA] hover:bg-[#6f1cc9]",
    icon: BrainCircuit,
    description:
      "24/7 syllabus-grounded AI study companion with step-by-step math & science help, quizzes, and citations.",
    usedBy: "Students (Grades 1–12)",
    paidBy: "Paid by parents via school fee",
    mockupLines: ["Source: Class 10 Science Ch.12", "Step 1: Identify V & R", "Practice Quiz: 5/5"],
    href: "/login",
  },
  {
    name: "Eduverse Kids",
    titleColor: "text-[#FF7000]",
    bgColor: "bg-[#FFF0E5]",
    borderColor: "border-[#FF7000]/25",
    shadowColor: "shadow-[#FF7000]/10",
    badgeBg: "bg-[#FF7000]",
    btnBg: "bg-[#FF7000] hover:bg-[#e56400]",
    icon: Baby,
    description:
      "Child-safe FLN studio (Ages 3–8) with English & Hindi letter/number tracing canvas, phonics voice & parent sync.",
    usedBy: "Young Learners (Ages 3–8)",
    paidBy: "Paid by parents via school fee",
    mockupLines: ["Trace: A — Apple · अ — अनार", "Voice Phonics Active", "★ 12 Stars Today"],
    href: "/login",
  },
];

function ProductCard({ product }: { product: ProductCardData }) {
  const Icon = product.icon;
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className={`relative mt-7 rounded-[22px] border ${product.borderColor} ${product.bgColor} shadow-lg ${product.shadowColor} p-6 pt-10 flex flex-col justify-between h-full`}
    >
      {/* Overlapping Top Circular Icon Badge */}
      <div
        className={`absolute -top-6 left-6 h-12 w-12 rounded-full ${product.badgeBg} text-white flex items-center justify-center shadow-md ring-4 ring-white`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="space-y-3">
        <h4 className={`text-xl font-extrabold ${product.titleColor}`}>{product.name}</h4>
        <p className="text-sm text-slate-700 leading-relaxed font-medium">
          {product.description}
        </p>

        <div className="text-xs space-y-1 pt-1 text-slate-600">
          <p>
            <strong>Used by:</strong> {product.usedBy}
          </p>
          <p>
            <strong>Paid by:</strong> {product.paidBy}
          </p>
        </div>

        {/* Mini Realistic Interface Mockup */}
        <div className="rounded-xl bg-white/90 border border-white p-3.5 shadow-sm space-y-1.5 mt-3">
          <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-bold text-slate-400 ml-1">Live Module Preview</span>
          </div>
          {product.mockupLines.map((line) => (
            <div key={line} className="text-[11px] font-semibold text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg">
              {line}
            </div>
          ))}
        </div>
      </div>

      <div className="pt-5">
        <Link
          href={product.href}
          className={`w-full py-2.5 px-4 rounded-full text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors ${product.btnBg}`}
        >
          Explore {product.name}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}

export function ProductsShowcase() {
  return (
    <section
      id="products"
      className="py-20 px-4 sm:px-6 bg-gradient-to-b from-[#EDF4FF] to-[#FFF5DF] dark:from-slate-950 dark:to-slate-900"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block rounded-full bg-[#EAF2FF] text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
            5-Product Ecosystem
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900 dark:text-white">
            One Unified Platform, Five Purpose-Built Products
          </h2>
        </div>

        {/* Central Circular Brand Hub */}
        <div className="flex flex-col items-center">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#1769E8] to-[#0754C9] text-white flex flex-col items-center justify-center shadow-xl ring-8 ring-white z-10">
            <Sparkles className="h-6 w-6" />
            <span className="text-[9px] font-extrabold tracking-wider mt-0.5">EDUVERSE</span>
          </div>

          {/* Desktop SVG Branching Connector */}
          <svg
            className="hidden lg:block w-full max-w-4xl h-16 -mt-2"
            viewBox="0 0 800 64"
            fill="none"
          >
            <path
              d="M 400 0 L 400 24 M 400 24 L 220 24 L 220 64 M 400 24 L 610 24 L 610 64"
              stroke="#1769E8"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              opacity="0.5"
            />
          </svg>
        </div>

        {/* Two Major Groups Side-by-Side on Desktop */}
        <div className="grid lg:grid-cols-12 gap-8 mt-4 lg:mt-0 items-start">
          {/* GROUP A — FOR THE SCHOOL (3 equal-width cards) */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EAF2FF] text-[#1769E8] flex items-center justify-center">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#1769E8] uppercase">
                    FOR THE SCHOOL
                  </p>
                  <h3 className="text-base font-bold text-slate-900">
                    Complete School Ecosystem
                  </h3>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                Paid by the school
              </span>
            </div>

            <div className="grid md:grid-cols-3 gap-5 items-stretch">
              {SCHOOL_PRODUCTS.map((p) => (
                <ProductCard key={p.name} product={p} />
              ))}
            </div>
          </div>

          {/* GROUP B — FOR STUDENTS AT HOME (2 equal-width cards) */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#F4E9FF] text-[#8425EA] flex items-center justify-center">
                  <Home className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#8425EA] uppercase">
                    FOR STUDENTS AT HOME
                  </p>
                  <h3 className="text-base font-bold text-slate-900">
                    Personalized Learning For Every Child
                  </h3>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                Paid by parents via the school fee
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-5 items-stretch">
              {HOME_PRODUCTS.map((p) => (
                <ProductCard key={p.name} product={p} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
