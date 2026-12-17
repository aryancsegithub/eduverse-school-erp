"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  Building2,
  GraduationCap,
  Users,
  Briefcase,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getPortalHomePath } from "@/lib/utils";

const ROLES = [
  {
    value: "PRINCIPAL",
    label: "School Principal",
    desc: "Register a new school workspace",
    icon: Building2,
  },
  {
    value: "STUDENT",
    label: "Student",
    desc: "Join a school with code (or default)",
    icon: GraduationCap,
  },
  {
    value: "PARENT",
    label: "Parent / Guardian",
    desc: "Monitor children & pay fees",
    icon: Users,
  },
  {
    value: "HOME_TUTOR",
    label: "Home Tutor",
    desc: "Join the Tutor Marketplace",
    icon: Briefcase,
  },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"PRINCIPAL" | "STUDENT" | "PARENT" | "HOME_TUTOR">("PRINCIPAL");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");
  const [city, setCity] = useState("");
  const [hourlyRate, setHourlyRate] = useState(600);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          ...(role === "PRINCIPAL" ? { schoolName, city } : {}),
          ...(role === "STUDENT" || role === "PARENT" ? { schoolCode: schoolCode || undefined } : {}),
          ...(role === "HOME_TUTOR" ? { city, hourlyRate: Number(hourlyRate) } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Registration failed");
        return;
      }
      router.push(getPortalHomePath(data.user.roleCode));
      router.refresh();
    } catch {
      setError("Network error while creating account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950 border-r border-slate-800">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-xl">
          <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <span>EDU<span className="text-blue-400">VERSE</span></span>
        </Link>

        <div className="space-y-5">
          <Badge className="bg-blue-500/20 text-blue-300 border border-blue-400/30">
            Create Your Account
          </Badge>
          <h1 className="text-3xl font-extrabold leading-tight">
            Launch Your School, Learning Portal, or Tutor Profile in Seconds
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            New Principals get an isolated multi-tenant school workspace with Academic Year, Classes, and Principal AI automatically provisioned.
          </p>
        </div>

        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-blue-400" />
          Passwords hashed with bcrypt; HttpOnly session cookies.
        </p>
      </div>

      <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex items-center justify-center p-6 sm:p-10">
        <div className="max-w-xl w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Create Account</h2>
              <p className="text-xs text-slate-500 mt-1">
                Select your role and fill in your details below.
              </p>
            </div>
            <Link href="/login" className="text-xs font-semibold text-blue-600 hover:underline">
              Already have an account? Sign In
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const active = role === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-blue-600"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Icon className="h-4 w-4 text-blue-600" />
                    <span>{r.label}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{r.desc}</p>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Full Name</label>
                <Input
                  required
                  placeholder="e.g. Priya Nair"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Email</label>
                <Input
                  type="email"
                  required
                  placeholder="priya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Password (min 8 characters)</label>
              <Input
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {role === "PRINCIPAL" && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">School Name</label>
                  <Input
                    required
                    placeholder="e.g. Horizon Public School"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">City</label>
                  <Input
                    placeholder="e.g. Pune"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>
            )}

            {(role === "STUDENT" || role === "PARENT") && (
              <div className="space-y-1">
                <label className="text-xs font-medium">
                  School Code <span className="text-slate-400">(optional — defaults to SVPS-001)</span>
                </label>
                <Input
                  placeholder="SVPS-001"
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                />
              </div>
            )}

            {role === "HOME_TUTOR" && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">City</label>
                  <Input
                    required
                    placeholder="e.g. Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Hourly Rate (₹)</label>
                  <Input
                    type="number"
                    min={100}
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value))}
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account & Enter Portal"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
