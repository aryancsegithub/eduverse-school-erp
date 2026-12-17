"use client";

import React from "react";
import { motion } from "framer-motion";
import { Database, BrainCircuit, Rocket, Layers, ArrowRight } from "lucide-react";

const HIGHLIGHTS = [
  {
    title: "One record, not five.",
    desc: "Every admission, attendance log, fee invoice, and exam mark lives in one normalized PostgreSQL database—zero manual syncing across disconnected apps.",
    icon: Database,
    color: "bg-[#EAF2FF] text-[#1769E8]",
  },
  {
    title: "Grounded, not generic.",
    desc: "Our tutor and role assistants use Retrieval-Augmented Generation (RAG) over your school's syllabus and live SQL metrics so answers are cited and accurate.",
    icon: BrainCircuit,
    color: "bg-[#F4E9FF] text-[#8425EA]",
  },
  {
    title: "Live in a week.",
    desc: "Guided 7-day onboarding migrates your students, staff, classes, and fee structures so your entire campus goes live without disrupting classes.",
    icon: Rocket,
    color: "bg-[#EAF9EC] text-[#00B52E]",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-950">
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5 space-y-5"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#1769E8]">
            <Layers className="h-3.5 w-3.5" />
            About Us
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900 dark:text-white leading-tight">
            One Unified Platform Replacing Fragmented School Software
          </h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Most schools juggle separate tools for fees, attendance, homework, live classes, and student tutoring. EDUVERSE brings institutional operations and personalized learning onto one cohesive platform.
          </p>
          <div className="pt-1">
            <a
              href="#mission"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1769E8] px-5 py-2.5 text-xs font-bold text-[#1769E8] hover:bg-[#EAF2FF] transition-colors"
            >
              More About Us
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>

        <div className="lg:col-span-7 grid sm:grid-cols-1 gap-4">
          {HIGHLIGHTS.map((h, i) => {
            const Icon = h.icon;
            return (
              <motion.div
                key={h.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-[#F7F8FA] dark:bg-slate-900 p-5 flex items-start gap-4 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all"
              >
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${h.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{h.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{h.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
