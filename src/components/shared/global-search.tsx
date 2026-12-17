"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  GraduationCap,
  Users,
  BookOpen,
  FileSpreadsheet,
  Sparkles,
  Compass,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export function GlobalSearch({ navItems }: { navItems: NavItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [results, setResults] = useState<{
    students: SearchHit[];
    teachers: SearchHit[];
    assignments: SearchHit[];
    exams: SearchHit[];
    documents: SearchHit[];
  }>({
    students: [],
    teachers: [],
    assignments: [],
    exams: [],
    documents: [],
  });

  useEffect(() => {
    const saved = localStorage.getItem("eduverse_recent_searches");
    if (saved) {
      try {
        setRecent(JSON.parse(saved));
      } catch {}
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults({ students: [], teachers: [], assignments: [], exams: [], documents: [] });
      return;
    }
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query.trim())}`);
      if (res.ok) {
        setResults(await res.json());
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  const navigateTo = (href: string, label?: string) => {
    if (label) {
      const updated = [label, ...recent.filter((r) => r !== label)].slice(0, 5);
      setRecent(updated);
      localStorage.setItem("eduverse_recent_searches", JSON.stringify(updated));
    }
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const matchingNav = navItems.filter((n) =>
    n.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-500 dark:text-slate-400 hover:border-blue-400 transition-colors cursor-pointer"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search...</span>
        <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-mono">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search students, teachers, homework, exams, modules..."
                className="flex-1 bg-transparent text-sm outline-none text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-4 text-sm">
              {query.trim().length < 2 && recent.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400 px-2 mb-1.5">
                    Recent
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {recent.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setQuery(r)}
                        className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingNav.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400 px-2 mb-1">
                    Navigation Modules
                  </p>
                  {matchingNav.map((n) => (
                    <button
                      key={n.href}
                      type="button"
                      onClick={() => navigateTo(n.href, n.label)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer"
                    >
                      <Compass className="h-4 w-4 text-[#1769E8]" />
                      <span className="font-medium">{n.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {[
                { label: "Students", items: results.students, icon: GraduationCap },
                { label: "Teachers", items: results.teachers, icon: Users },
                { label: "Assignments", items: results.assignments, icon: BookOpen },
                { label: "Examinations", items: results.exams, icon: FileSpreadsheet },
                { label: "Syllabus Documents", items: results.documents, icon: Sparkles },
              ].map((group) => {
                if (!group.items.length) return null;
                const Icon = group.icon;
                return (
                  <div key={group.label}>
                    <p className="text-[11px] font-bold uppercase text-slate-400 px-2 mb-1">
                      {group.label}
                    </p>
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.href, item.title)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 text-slate-400" />
                          <span className="font-medium">{item.title}</span>
                        </span>
                        <span className="text-xs text-slate-400">{item.subtitle}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
