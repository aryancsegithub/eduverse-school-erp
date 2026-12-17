"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Smartphone,
  Building2,
  BrainCircuit,
  MonitorPlay,
  Baby,
  FlaskConical,
  ArrowRight,
  Download,
} from "lucide-react";

const APPS = [
  {
    id: "erp",
    name: "Eduverse ERP App",
    badge: "PWA + Mobile Web Ready",
    color: "bg-[#EAF2FF] text-[#1769E8]",
    accentBtn: "bg-[#1769E8] hover:bg-[#0754C9]",
    icon: Building2,
    screens: [
      { tab: "Overview", items: ["Attendance Today: 96.4%", "Fees Collected: ₹42.8L", "12 New Admissions"] },
      { tab: "Quick Actions", items: ["Mark Class Attendance", "Generate Fee Invoice", "Approve Leave Request"] },
    ],
  },
  {
    id: "tutor",
    name: "Eduverse AI Tutor",
    badge: "PWA + Mobile Web Ready",
    color: "bg-[#F4E9FF] text-[#8425EA]",
    accentBtn: "bg-[#8425EA] hover:bg-[#6f1cc9]",
    icon: BrainCircuit,
    screens: [
      { tab: "Doubt Solver", items: ["Ohm's Law: V = I × R", "Source: Class 10 Sci Ch.12", "Step-by-Step Hint Ready"] },
      { tab: "Quizzes", items: ["Quadratic Equations (5 Qs)", "Electricity Revision", "92% Mastery Score"] },
    ],
  },
  {
    id: "master",
    name: "Eduverse AI Master",
    badge: "Tablet & Smartboard Ready",
    color: "bg-[#EAF9EC] text-[#00B52E]",
    accentBtn: "bg-[#00B52E] hover:bg-[#009926]",
    icon: MonitorPlay,
    screens: [
      { tab: "Whiteboard", items: ["Interactive Touch Canvas", "4-Color Pen & Eraser", "Live Poll: 92% Got It"] },
      { tab: "Copilot", items: ["45-Min Lesson Plan", "Auto-Grade Homework", "Draft Parent Notice"] },
    ],
  },
  {
    id: "kids",
    name: "Eduverse AI Kids Tutor",
    badge: "Offline-Capable Canvas",
    color: "bg-[#FFF0E5] text-[#FF7000]",
    accentBtn: "bg-[#FF7000] hover:bg-[#e56400]",
    icon: Baby,
    screens: [
      { tab: "Tracing", items: ["Trace A — Apple", "Trace अ — अनार", "Voice Phonics Active"] },
      { tab: "Rewards", items: ["★ 12 Stars Earned", "Parent Sync Active", "100% Child-Safe AI"] },
    ],
  },
  {
    id: "labs",
    name: "Eduverse AI Labs",
    badge: "Interactive HTML5 Practicals",
    color: "bg-[#E4F9FC] text-[#00BDD6]",
    accentBtn: "bg-[#00BDD6] hover:bg-[#00a3b8]",
    icon: FlaskConical,
    screens: [
      { tab: "Simulations", items: ["Physics: Ohm's Law", "Chemistry: pH Titration", "Biology: Photosynthesis"] },
      { tab: "Lab Report", items: ["Live Parameter Sliders", "Observation Table Sync", "Teacher Grading Ready"] },
    ],
  },
];

export function MobileAppsSection() {
  const [selectedScreens, setSelectedScreens] = useState<Record<string, number>>({});

  return (
    <section id="get-app" className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-900">
      <div className="max-w-[1320px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] text-[#1769E8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider">
            <Smartphone className="h-3.5 w-3.5" />
            Installable Mobile Web App (PWA)
          </span>
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
            Open &amp; Interact on Any Phone, Tablet or Desktop
          </h2>
          <p className="text-sm text-slate-600">
            Install EDUVERSE AI directly to your mobile home screen (PWA enabled) with a native bottom tab bar. Tap screen tabs below to preview each app.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {APPS.map((app) => {
            const Icon = app.icon;
            const activeTab = selectedScreens[app.id] ?? 0;
            const currentScreen = app.screens[activeTab] ?? app.screens[0]!;

            return (
              <div
                key={app.id}
                className="rounded-3xl border border-slate-200 bg-[#F7F8FA] p-4 flex flex-col justify-between hover:shadow-lg transition-shadow"
              >
                {/* Interactive Device Mockup Frame */}
                <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-3">
                  <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto" />
                  <div className={`h-10 w-10 rounded-2xl mx-auto flex items-center justify-center ${app.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-center text-slate-900">
                    {app.name}
                  </h3>

                  {/* Interactive Screen Switcher */}
                  <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg">
                    {app.screens.map((scr, idx) => (
                      <button
                        key={scr.tab}
                        type="button"
                        onClick={() =>
                          setSelectedScreens((prev) => ({ ...prev, [app.id]: idx }))
                        }
                        className={`py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                          activeTab === idx
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {scr.tab}
                      </button>
                    ))}
                  </div>

                  <ul className="space-y-1.5 text-[11px] text-slate-700 min-h-[106px]">
                    {currentScreen.items.map((h) => (
                      <li key={h} className="bg-slate-50 px-2.5 py-1.5 rounded-lg font-medium">
                        ✓ {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 space-y-2 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                    <Download className="h-3 w-3" />
                    {app.badge}
                  </span>
                  <Link
                    href="/login"
                    className={`w-full py-2 px-3 rounded-full text-xs font-bold text-white inline-flex items-center justify-center gap-1 transition-colors ${app.accentBtn}`}
                  >
                    Open App <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
