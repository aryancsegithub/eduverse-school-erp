"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Shield,
  ArrowRight,
  UserCheck,
  GraduationCap,
  Building2,
  BookOpen,
  Users,
  Briefcase,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getPortalHomePath } from "@/lib/utils";

const DEMO_ROLES = [
  {
    role: "SUPER_ADMIN",
    label: "Super Admin",
    desc: "Platform SaaS, Schools & Audit Logs",
    icon: ShieldCheck,
    accent: "text-violet-600 bg-violet-50 dark:bg-violet-950/60",
  },
  {
    role: "PRINCIPAL",
    label: "Principal / Admin",
    desc: "Sunrise Valley ERP & Principal AI",
    icon: Building2,
    accent: "text-blue-600 bg-blue-50 dark:bg-blue-950/60",
  },
  {
    role: "TEACHER",
    label: "Teacher",
    desc: "Attendance, Exams, Smart Board & AI",
    icon: BookOpen,
    accent: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60",
  },
  {
    role: "STUDENT",
    label: "Student (Grade 10)",
    desc: "AI Tutor, Virtual Labs & Kids Studio",
    icon: GraduationCap,
    accent: "text-sky-600 bg-sky-50 dark:bg-sky-950/60",
  },
  {
    role: "PARENT",
    label: "Parent",
    desc: "Multi-Child Tracker, Fees & Parent AI",
    icon: Users,
    accent: "text-amber-600 bg-amber-50 dark:bg-amber-950/60",
  },
  {
    role: "HOME_TUTOR",
    label: "Home Tutor",
    desc: "Marketplace Profile & Bookings",
    icon: Briefcase,
    accent: "text-pink-600 bg-pink-50 dark:bg-pink-950/60",
  },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Login failed");
        return;
      }
      router.push(getPortalHomePath(data.user.roleCode));
      router.refresh();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Demo login failed");
        return;
      }
      router.push(getPortalHomePath(data.user.roleCode));
      router.refresh();
    } catch {
      setError("Network error while launching demo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white grid lg:grid-cols-12">
      {/* Left Branded Showcase */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950 border-r border-slate-800">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-xl">
          <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <span>EDU<span className="text-blue-400">VERSE</span></span>
        </Link>

        <div className="space-y-6">
          <Badge variant="default" className="bg-blue-500/20 text-blue-300 border border-blue-400/30">
            Unified School Operating System
          </Badge>
          <h1 className="text-3xl font-extrabold leading-tight">
            One Sign-In for Your Entire Educational Ecosystem
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Experience real PostgreSQL-backed ERP, LMS, Financial Invoicing, RAG AI Tutors, Interactive Virtual Science Labs, and the Home Tutor Marketplace.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="text-xl font-bold text-blue-400">6 Portals</p>
              <p className="text-xs text-slate-400">Role-isolated access</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="text-xl font-bold text-emerald-400">1 Database</p>
              <p className="text-xs text-slate-400">Real-time sync</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-blue-400" />
          Server-side RBAC & multi-tenant schoolId isolation enforced.
        </p>
      </div>

      {/* Right Auth & Demo Switcher */}
      <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex items-center justify-center p-6 sm:p-10">
        <div className="max-w-2xl w-full space-y-8">
          <div className="lg:hidden flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <span>EDUVERSE AI</span>
            </Link>
            <Link href="/" className="text-xs text-blue-600 hover:underline">
              Back to Home
            </Link>
          </div>

          {/* 1-Click Demo Portal */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Instant 6-Role Live Demo</h2>
                <p className="text-xs text-slate-500">
                  Pre-loaded on Sunrise Valley Public School (Synthetic Demo Data)
                </p>
              </div>
              <Badge variant="warning">Demo Sandbox</Badge>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DEMO_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(item.role)}
                    className="group text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${item.accent}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-sm group-hover:text-blue-600 transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Standard Email/Password Login */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold">Or Sign In with Credentials</h2>
              <Link href="/register" className="text-xs font-semibold text-blue-600 hover:underline">
                Create New Account →
              </Link>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              For registered school administrators, teachers, students, parents, and tutors.
            </p>
            <form onSubmit={handleLogin} className="grid sm:grid-cols-3 gap-3">
              <Input
                type="email"
                required
                placeholder="principal@sunrise.eduverse.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="submit" disabled={loading}>
                <UserCheck className="h-4 w-4" />
                {loading ? "Signing in..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
