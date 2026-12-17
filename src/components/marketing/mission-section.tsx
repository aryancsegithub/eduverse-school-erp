"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  MonitorPlay,
  GraduationCap,
  Users,
  ArrowRight,
} from "lucide-react";

const AUDIENCES = [
  {
    id: "schools",
    label: "For Schools",
    shortDesc: "Smarter Management, Better Efficiency",
    prefix: "For Schools — ",
    highlight: "Smarter Management",
    suffix:
      " And Better Efficiency, With Admissions, Fees, Attendance And Staff On One Connected Platform.",
    icon: Building2,
    iconColor: "text-[#1769E8] border-[#1769E8]/30 bg-white",
  },
  {
    id: "teachers",
    label: "For Teachers",
    shortDesc: "Effortless Teaching, Stronger Impact",
    prefix: "For Teachers — ",
    highlight: "Effortless Teaching",
    suffix:
      " And Stronger Impact, With AI Lesson Plans, Smart Whiteboards And Instant Grading Tools.",
    icon: MonitorPlay,
    iconColor: "text-[#8425EA] border-[#8425EA]/30 bg-white",
  },
  {
    id: "students",
    label: "For Students",
    shortDesc: "Personalized Learning, Brighter Future",
    prefix: "For Students — ",
    highlight: "Personalized Learning",
    suffix:
      " And A Brighter Future, With 24/7 Syllabus-Grounded AI Tutoring And Interactive Science Labs.",
    icon: GraduationCap,
    iconColor: "text-[#00B52E] border-[#00B52E]/30 bg-white",
  },
  {
    id: "parents",
    label: "For Parents",
    shortDesc: "Stay Connected, Always Informed",
    prefix: "For Parents — ",
    highlight: "Stay Connected",
    suffix:
      " And Always Informed, With Real-Time Attendance, Fee Receipts And AI Progress Summaries.",
    icon: Users,
    iconColor: "text-[#FF7000] border-[#FF7000]/30 bg-white",
  },
] as const;

export function MissionSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % AUDIENCES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const current = AUDIENCES[activeIdx]!;

  return (
    <section id="mission" className="py-14 sm:py-16 px-4 sm:px-8 bg-[#FFF5DF] dark:bg-slate-900">
      <div className="max-w-[1240px] mx-auto space-y-8">
        {/* Centered Outlined Capsule Title with Flanking Lines */}
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-10 sm:w-14 bg-[#F2C6A0]" />
          <span className="rounded-full border border-[#F2C6A0] bg-[#FFF5DF] px-5 py-1.5 text-[11px] font-bold tracking-widest text-[#E66A1F] uppercase">
            OUR MISSION
          </span>
          <span className="h-px w-10 sm:w-14 bg-[#F2C6A0]" />
        </div>

        {/* Wide Rounded Photographic Hero Container */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative rounded-[28px] overflow-hidden shadow-2xl shadow-amber-950/15 min-h-[500px] lg:min-h-[540px] flex flex-col justify-between bg-slate-900"
        >
          {/* Full-Bleed Editorial Background Photo */}
          <img
            src="/images/mission-student.jpg"
            alt="Student thinking with AI learning ecosystem"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/20 pointer-events-none" />

          {/* Upper Area: Left Floating AI Lightbulb + Pills | Right Glassmorphism Card */}
          <div className="relative z-10 flex-1 grid lg:grid-cols-12 gap-6 p-5 sm:p-8 items-start">
            {/* LEFT SIDE: Floating AI Lightbulb + 4 Stakeholder Pills + SVG Dotted Lines */}
            <div className="lg:col-span-6 relative h-[220px] sm:h-[260px] hidden sm:block">
              {/* SVG Dotted Connector Lines */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 500 260"
                fill="none"
              >
                <path
                  d="M 155 72 Q 195 72 222 86"
                  stroke="#1769E8"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 135 162 Q 180 155 218 112"
                  stroke="#8425EA"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 335 76 Q 295 76 268 88"
                  stroke="#00B52E"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 345 168 Q 300 160 272 115"
                  stroke="#FF7000"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* Glowing AI Lightbulb */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-[43%] top-[10%] flex flex-col items-center"
              >
                <div className="h-16 w-16 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shadow-[0_0_32px_rgba(251,191,36,0.85)] flex items-center justify-center border-2 border-amber-100">
                  <span className="text-lg font-extrabold text-white tracking-tight">AI</span>
                </div>
                <div className="h-2.5 w-6 rounded-b-md bg-blue-700 -mt-0.5" />
              </motion.div>

              {/* Pill 1: For Schools */}
              <button
                type="button"
                onClick={() => setActiveIdx(0)}
                className="absolute left-[4%] top-[18%] bg-white/95 backdrop-blur-md rounded-xl shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-slate-800 hover:scale-105 transition-transform cursor-pointer"
              >
                <span className="h-6 w-6 rounded-md bg-[#EAF2FF] text-[#1769E8] flex items-center justify-center">
                  <Building2 className="h-3.5 w-3.5" />
                </span>
                <span>For Schools</span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#1769E8] ring-2 ring-white ml-1" />
              </button>

              {/* Pill 2: For Teachers */}
              <button
                type="button"
                onClick={() => setActiveIdx(1)}
                className="absolute left-[2%] top-[54%] bg-white/95 backdrop-blur-md rounded-xl shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-slate-800 hover:scale-105 transition-transform cursor-pointer"
              >
                <span className="h-6 w-6 rounded-md bg-[#F4E9FF] text-[#8425EA] flex items-center justify-center">
                  <MonitorPlay className="h-3.5 w-3.5" />
                </span>
                <span>For Teachers</span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#8425EA] ring-2 ring-white ml-1" />
              </button>

              {/* Pill 3: For Students */}
              <button
                type="button"
                onClick={() => setActiveIdx(2)}
                className="absolute right-[6%] top-[20%] bg-white/95 backdrop-blur-md rounded-xl shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-slate-800 hover:scale-105 transition-transform cursor-pointer"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#00B52E] ring-2 ring-white mr-0.5" />
                <span className="h-6 w-6 rounded-md bg-[#EAF9EC] text-[#00B52E] flex items-center justify-center">
                  <GraduationCap className="h-3.5 w-3.5" />
                </span>
                <span>For Students</span>
              </button>

              {/* Pill 4: For Parents */}
              <button
                type="button"
                onClick={() => setActiveIdx(3)}
                className="absolute right-[4%] top-[56%] bg-white/95 backdrop-blur-md rounded-xl shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-slate-800 hover:scale-105 transition-transform cursor-pointer"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF7000] ring-2 ring-white mr-0.5" />
                <span className="h-6 w-6 rounded-md bg-[#FFF0E5] text-[#FF7000] flex items-center justify-center">
                  <Users className="h-3.5 w-3.5" />
                </span>
                <span>For Parents</span>
              </button>
            </div>

            {/* RIGHT SIDE: Translucent Frosted Glassmorphism Content Panel */}
            <div className="lg:col-span-6 flex items-center justify-end pt-2 lg:pt-6">
              <div className="w-full max-w-[500px] rounded-[24px] bg-white/60 backdrop-blur-xl border border-white/70 shadow-2xl p-6 sm:p-8 min-h-[245px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="h-1 w-9 rounded-full bg-[#FF7000]" />
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-[1.35]">
                      {current.prefix}
                      <span className="text-[#FF7000]">{current.highlight}</span>
                      {current.suffix}
                    </h3>
                  </motion.div>
                </AnimatePresence>

                {/* Slider Indicator Dots */}
                <div className="flex items-center gap-2 pt-6">
                  {AUDIENCES.map((a, idx) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Slide ${a.label}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIdx
                          ? "w-7 bg-[#FF7000]"
                          : "w-1.5 bg-slate-600/35 hover:bg-slate-600/60"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM: Horizontal Glassmorphism Navigation Bar (4 Equal Sections) */}
          <div className="relative z-10 mx-4 sm:mx-6 mb-5 rounded-2xl bg-white/75 backdrop-blur-xl border border-white/80 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-300/50 overflow-hidden">
            {AUDIENCES.map((a, idx) => {
              const Icon = a.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex items-center gap-3.5 px-4 py-3.5 text-left transition-all cursor-pointer ${
                    active ? "bg-white/90 shadow-inner" : "hover:bg-white/50"
                  }`}
                >
                  <div
                    className={`h-11 w-11 rounded-full border-2 flex items-center justify-center shrink-0 shadow-sm ${a.iconColor}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{a.label}</p>
                    <p className="text-[11px] font-medium text-slate-600 leading-tight mt-0.5">
                      {a.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Centered Link */}
        <div className="text-center pt-1">
          <a
            href="#solutions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769E8] hover:underline"
          >
            What our mission means for each person
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
