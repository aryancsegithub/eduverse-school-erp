"use client";

import React, { useState } from "react";
import {
  Rocket,
  Database,
  GraduationCap,
  Users,
  CheckCircle2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ONBOARDING_STEPS = [
  { day: "Day 1", title: "Kick-off call", desc: "School workspace setup, branding & academic year configuration.", icon: Rocket },
  { day: "Day 2–3", title: "Data migration", desc: "CSV/Excel student, staff & fee structure import with duplicate check.", icon: Database },
  { day: "Day 4–5", title: "Staff training", desc: "Hands-on walkthroughs for Principal, Teachers & Accountants.", icon: GraduationCap },
  { day: "Day 6", title: "Parents onboarded", desc: "Parent portal credentials, fee links & Tutor activation.", icon: Users },
  { day: "Day 7", title: "You're live", desc: "Full campus launch with real-time attendance, ERP & smart learning.", icon: CheckCircle2 },
];

export function OnboardingAndContact() {
  const [form, setForm] = useState({
    fullName: "",
    workEmail: "",
    schoolName: "",
    phoneNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);
    try {
      const res = await fetch("/api/public/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Please check your details and try again.");
        return;
      }
      setSuccess(data.message);
      setForm({ fullName: "", workEmail: "", schoolName: "", phoneNumber: "" });
    } catch {
      setError("Network error while submitting demo request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 7-Day Onboarding Timeline */}
      <section className="py-20 px-4 sm:px-6 bg-[#FFF5DF] dark:bg-slate-950">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="inline-block rounded-full bg-white text-[#FF7000] px-4 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm">
              Rapid Campus Launch
            </span>
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold text-slate-900">
              Go Live in Just 7 Days
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 relative">
            {ONBOARDING_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.day}
                  className="rounded-2xl bg-white border border-amber-200/80 p-5 shadow-sm flex flex-col items-start gap-3"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFF0E5] text-[#FF7000]">
                      {step.day}
                    </span>
                    <Icon className="h-5 w-5 text-[#1769E8]" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Book a Demo Form */}
      <section id="book-demo" className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-900">
        <div className="max-w-3xl mx-auto rounded-[28px] border border-slate-200 bg-[#EDF4FF]/60 p-8 sm:p-10 shadow-lg">
          <div className="text-center space-y-2 mb-8">
            <span className="inline-block rounded-full bg-[#FFF0E5] text-[#FF7000] px-4 py-1 text-xs font-extrabold uppercase tracking-wider">
              Book a Demo
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Schedule a Personalized School Walkthrough
            </h2>
            <p className="text-sm text-slate-600">
              See how EDUVERSE AI unifies your campus ERP, LMS, and AI learning suite.
            </p>
          </div>

          {success && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Full Name *</label>
              <Input
                required
                placeholder="Dr. Meera Deshmukh"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Work Email *</label>
              <Input
                type="email"
                required
                placeholder="principal@school.edu.in"
                value={form.workEmail}
                onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">School Name *</label>
              <Input
                required
                placeholder="Sunrise Valley Public School"
                value={form.schoolName}
                onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Phone Number *</label>
              <Input
                required
                placeholder="+91 98100 00000"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#FF7000] hover:bg-[#e56400] text-white h-12 text-sm font-bold shadow-md shadow-[#FF7000]/25"
              >
                <Send className="h-4 w-4" />
                {loading ? "Submitting..." : "Book a Free Demo"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
