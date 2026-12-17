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
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const FLOATING_BADGES = [
  { label: "AI ERP", icon: Building2, bg: "bg-[#EAF2FF] text-[#1769E8] border-[#1769E8]/20" },
  { label: "AI Master", icon: MonitorPlay, bg: "bg-[#EAF9EC] text-[#00B52E] border-[#00B52E]/20" },
  { label: "AI Labs", icon: FlaskConical, bg: "bg-[#E4F9FC] text-[#00BDD6] border-[#00BDD6]/20" },
  { label: "AI Tutor", icon: BrainCircuit, bg: "bg-[#F4E9FF] text-[#8425EA] border-[#8425EA]/20" },
  { label: "Kids Tutor", icon: Baby, bg: "bg-[#FFF0E5] text-[#FF7000] border-[#FF7000]/20" },
];

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 bg-gradient-to-br from-[#FFF5DF] via-white to-[#EDF4FF] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
    >
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 space-y-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#1769E8]/20 px-4 py-1.5 text-xs font-bold text-[#1769E8] shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#FF7000]" />
            Unified School Operating System · Built for K-12 Institutions
          </span>

          <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            One Intelligent Ecosystem for{" "}
            <span className="text-[#1769E8] dark:text-blue-400">Schools, Teachers, Students &amp; Parents</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-medium leading-relaxed max-w-2xl">
            EDUVERSE unifies 55+ School ERP modules with Master Smart Classrooms, Virtual Science Labs, Syllabus-Grounded Tutor, and Kids Studio—all powered by one shared school record.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href="#book-demo"
              className="px-7 py-3.5 rounded-full text-sm font-bold bg-[#FF7000] hover:bg-[#e56400] text-white shadow-lg shadow-[#FF7000]/25 inline-flex items-center gap-2 transition-all"
            >
              Book a Demo
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#live-demo"
              className="px-7 py-3.5 rounded-full text-sm font-bold bg-white border-2 border-[#1769E8] text-[#1769E8] hover:bg-[#EAF2FF] inline-flex items-center gap-2 transition-all"
            >
              Live Demo Portals
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00B52E]" />
              5 Integrated AI Products
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00B52E]" />
              CBSE / ICSE / State Boards
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00B52E]" />
              7-Day School Onboarding
            </span>
          </div>
        </motion.div>

        {/* Right Floating Ecosystem Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="relative rounded-[28px] bg-white/85 dark:bg-slate-900/90 backdrop-blur-xl border border-white dark:border-slate-800 shadow-2xl shadow-blue-900/10 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1769E8] dark:text-blue-400">
                  Connected Ecosystem
                </p>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  5 Products · 1 Login
                </h3>
              </div>
              <Link
                href="/login"
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-[#EAF2FF] text-[#1769E8] hover:bg-[#1769E8] hover:text-white transition-colors"
              >
                Open Sandbox →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FLOATING_BADGES.map((b, idx) => {
                const Icon = b.icon;
                return (
                  <motion.div
                    key={b.label}
                    animate={{ y: [0, idx % 2 === 0 ? -4 : 4, 0] }}
                    transition={{ duration: 3.5 + idx * 0.4, repeat: Infinity, ease: "easeInOut" }}
                    className={`rounded-2xl border p-3.5 flex flex-col items-center text-center gap-2 ${b.bg}`}
                  >
                    <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold">{b.label}</span>
                  </motion.div>
                );
              })}
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-3.5 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-extrabold text-[#1769E8]">55+</span>
                <span className="text-[11px] font-semibold text-slate-500">ERP Modules</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EDF4FF] p-4 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Single Database · Zero Data Silos
              </span>
              <span className="font-bold text-[#0754C9]">PostgreSQL + AI</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
