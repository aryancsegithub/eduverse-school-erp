"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ChevronDown,
  Menu,
  X,
  Building2,
  MonitorPlay,
  FlaskConical,
  BrainCircuit,
  Baby,
  Sun,
  Moon,
} from "lucide-react";
import { useAppPreferences } from "@/components/providers/app-preferences-provider";

const PRODUCT_DROPDOWN = [
  { name: "Eduverse ERP", desc: "55+ School Management Modules", href: "#products", icon: Building2, color: "text-[#1769E8] bg-[#EAF2FF]" },
  { name: "Eduverse Master", desc: "Smart Classroom & Teacher App", href: "#products", icon: MonitorPlay, color: "text-[#00B52E] bg-[#EAF9EC]" },
  { name: "Eduverse Labs", desc: "Virtual Science Practicals", href: "#products", icon: FlaskConical, color: "text-[#00BDD6] bg-[#E4F9FC]" },
  { name: "Eduverse Tutor", desc: "24/7 Syllabus-Grounded Tutor", href: "#products", icon: BrainCircuit, color: "text-[#8425EA] bg-[#F4E9FF]" },
  { name: "Eduverse Kids", desc: "Ages 3–8 FLN & Tracing", href: "#products", icon: Baby, color: "text-[#FF7000] bg-[#FFF0E5]" },
];

export function MarketingNavbar() {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resolvedTheme, setTheme } = useAppPreferences();

  return (
    <header className="sticky top-0 z-50 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        {/* Left Logo */}
        <Link href="#home" className="flex items-center gap-2.5 tracking-tight shrink-0">
          <div className="h-9 w-9 rounded-xl bg-[#1769E8] text-white flex items-center justify-center shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-extrabold text-lg text-slate-900 dark:text-white">
              EDU<span className="text-[#1769E8]">VERSE</span>
            </span>
            <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 -mt-0.5">
              Unified School Ecosystem
            </span>
          </div>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden xl:flex items-center gap-6 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200">
          <a href="#home" className="hover:text-[#1769E8] transition-colors">Home</a>
          <a href="#about" className="hover:text-[#1769E8] transition-colors">About Us</a>
          <a href="#mission" className="hover:text-[#1769E8] transition-colors">Our Mission</a>

          <div
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsOpen((o) => !o)}
              className="inline-flex items-center gap-1 hover:text-[#1769E8] transition-colors py-2 cursor-pointer"
            >
              Products
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${productsOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {productsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full w-72 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 space-y-1"
                >
                  {PRODUCT_DROPDOWN.map((p) => {
                    const Icon = p.icon;
                    return (
                      <a
                        key={p.name}
                        href={p.href}
                        onClick={() => setProductsOpen(false)}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${p.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-500">{p.desc}</p>
                        </div>
                      </a>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a href="#ai-features" className="hover:text-[#1769E8] transition-colors">AI Features</a>
          <a href="#solutions" className="hover:text-[#1769E8] transition-colors">Solutions</a>
          <a href="#get-app" className="hover:text-[#1769E8] transition-colors">Get the App</a>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark", false)}
            aria-label="Toggle theme"
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {resolvedTheme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            href="/login"
            className="px-3.5 py-2 rounded-full text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[#1769E8] transition-colors"
          >
            Login
          </Link>
          <a
            href="#live-demo"
            className="px-4 py-2 rounded-full text-xs font-bold border border-[#1769E8] text-[#1769E8] hover:bg-[#EAF2FF] transition-colors"
          >
            Live Demo
          </a>
          <a
            href="#book-demo"
            className="px-4 py-2 rounded-full text-xs font-bold bg-[#FF7000] hover:bg-[#e56400] text-white shadow-sm shadow-[#FF7000]/25 transition-all"
          >
            Book a Demo
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          className="xl:hidden p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-700">
              <a href="#home" onClick={() => setMobileOpen(false)} className="py-1.5">Home</a>
              <a href="#about" onClick={() => setMobileOpen(false)} className="py-1.5">About Us</a>
              <a href="#mission" onClick={() => setMobileOpen(false)} className="py-1.5">Our Mission</a>
              <a href="#products" onClick={() => setMobileOpen(false)} className="py-1.5">Products</a>
              <a href="#ai-features" onClick={() => setMobileOpen(false)} className="py-1.5">AI Features</a>
              <a href="#solutions" onClick={() => setMobileOpen(false)} className="py-1.5">Solutions</a>
              <a href="#get-app" onClick={() => setMobileOpen(false)} className="py-1.5">Get the App</a>
              <Link href="/login" onClick={() => setMobileOpen(false)} className="py-1.5 text-[#1769E8]">Login</Link>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <a
                href="#live-demo"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full text-xs font-bold border border-[#1769E8] text-[#1769E8]"
              >
                Live Demo
              </a>
              <a
                href="#book-demo"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full text-xs font-bold bg-[#FF7000] text-white"
              >
                Book a Demo
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
