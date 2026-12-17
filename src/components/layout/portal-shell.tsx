"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  BookOpen,
  FileSpreadsheet,
  CreditCard,
  MessageSquare,
  Sparkles,
  FlaskConical,
  Baby,
  MonitorPlay,
  Briefcase,
  Building2,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  BarChart3,
  Bus,
  ChevronRight,
  Calendar,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppPreferences } from "@/components/providers/app-preferences-provider";
import { GlobalSearch } from "@/components/shared/global-search";
import { NotificationBell } from "@/components/shared/notification-bell";
import { FloatingAIAssistant } from "@/components/ai/floating-ai-assistant";

export interface PortalUser {
  userId: string;
  email: string;
  fullName: string;
  roleCode: string;
  isDemo: boolean;
  schoolName: string | null;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  SUPER_ADMIN: [
    { label: "Platform Overview", href: "/super-admin", icon: LayoutDashboard },
    { label: "Schools & Tenants", href: "/super-admin/schools", icon: Building2 },
    { label: "Subscriptions & Plans", href: "/super-admin/plans", icon: CreditCard },
    { label: "Audit & Health", href: "/super-admin/audit", icon: ShieldCheck },
  ],
  PRINCIPAL: [
    { label: "School Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Admissions", href: "/admin/admissions", icon: Users },
    { label: "Students (SIS)", href: "/admin/students", icon: GraduationCap },
    { label: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
    { label: "Academics & Exams", href: "/admin/academics", icon: BookOpen },
    { label: "Fees & Finance", href: "/admin/finance", icon: CreditCard },
    { label: "Operations & HR", href: "/admin/operations", icon: Bus },
    { label: "Analytics & AI", href: "/admin/analytics", icon: BarChart3 },
  ],
  SCHOOL_ADMIN: [
    { label: "School Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Admissions", href: "/admin/admissions", icon: Users },
    { label: "Students (SIS)", href: "/admin/students", icon: GraduationCap },
    { label: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
    { label: "Academics & Exams", href: "/admin/academics", icon: BookOpen },
    { label: "Fees & Finance", href: "/admin/finance", icon: CreditCard },
    { label: "Operations & HR", href: "/admin/operations", icon: Bus },
    { label: "Analytics & AI", href: "/admin/analytics", icon: BarChart3 },
  ],
  TEACHER: [
    { label: "Teacher Dashboard", href: "/teacher", icon: LayoutDashboard },
    { label: "Attendance", href: "/teacher/attendance", icon: CalendarCheck },
    { label: "Homework & LMS", href: "/teacher/assignments", icon: BookOpen },
    { label: "Exams & Marks", href: "/teacher/exams", icon: FileSpreadsheet },
    { label: "AI Smart Classroom", href: "/teacher/smart-classroom", icon: MonitorPlay },
    { label: "AI Teacher Copilot", href: "/teacher/ai-copilot", icon: Sparkles },
  ],
  STUDENT: [
    { label: "My Dashboard", href: "/student", icon: LayoutDashboard },
    { label: "Homework & Exams", href: "/student/academics", icon: BookOpen },
    { label: "AI Tutor (RAG)", href: "/student/ai-tutor", icon: Sparkles },
    { label: "AI Virtual Labs", href: "/student/labs", icon: FlaskConical },
    { label: "AI Kids Studio", href: "/student/kids", icon: Baby },
  ],
  PARENT: [
    { label: "Parent Overview", href: "/parent", icon: LayoutDashboard },
    { label: "Fees & Receipts", href: "/parent/fees", icon: CreditCard },
    { label: "Messages & PTM", href: "/parent/communication", icon: MessageSquare },
    { label: "AI Parent Assistant", href: "/parent/ai-assistant", icon: Sparkles },
    { label: "Home Tutor Market", href: "/parent/tutors", icon: Briefcase },
  ],
  HOME_TUTOR: [
    { label: "Tutor Dashboard", href: "/tutor", icon: LayoutDashboard },
    { label: "Bookings & Sessions", href: "/tutor/bookings", icon: CalendarCheck },
  ],
};

export function PortalShell({
  user,
  children,
}: {
  user: PortalUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resolvedTheme, setTheme } = useAppPreferences();

  const baseItems = NAV_BY_ROLE[user.roleCode] ?? NAV_BY_ROLE.STUDENT!;
  const navItems = [
    ...baseItems,
    ...(user.roleCode !== "SUPER_ADMIN" && user.roleCode !== "HOME_TUTOR"
      ? [{ label: "Calendar", href: "/calendar", icon: Calendar }]
      : []),
    { label: "Settings", href: "/settings", icon: Settings },
  ];
  const currentItem = navItems.find((i) => i.href === pathname);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const initials = user.fullName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50/80 dark:bg-slate-950 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-68 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col transition-transform lg:translate-x-0 lg:static",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <span>EDU<span className="text-blue-600">VERSE</span></span>
          </Link>
          <button
            className="lg:hidden p-1"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-3 mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Active Institution
          </p>
          <p className="text-xs font-bold truncate mt-0.5">
            {user.schoolName ?? "Platform Global"}
          </p>
          <Badge variant="default" className="mt-2 text-[10px]">
            {user.roleCode.replace("_", " ")}
          </Badge>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {active && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.fullName}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {user.isDemo && (
          <div className="bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-orange-500/15 border-b border-amber-200/80 dark:border-amber-900/60 px-4 lg:px-8 py-1.5 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
            <span>
              <strong>DEMO SANDBOX:</strong> Exploring with pre-seeded synthetic records.
            </span>
            <Link href="/login" className="underline font-semibold hover:text-amber-700">
              Switch Role Portal →
            </Link>
          </div>
        )}

        <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 hidden sm:inline">Portal</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-800 dark:text-slate-100">
                {currentItem?.label ?? "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GlobalSearch navItems={navItems} />
            <NotificationBell />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 lg:p-8 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <FloatingAIAssistant roleCode={user.roleCode} />

        {/* Native Mobile App Bottom Tab Bar */}
        <nav
          aria-label="Mobile app navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around"
        >
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors",
                  active
                    ? "text-[#1769E8] dark:text-blue-400"
                    : "text-slate-500 dark:text-slate-400"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[60px]">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
