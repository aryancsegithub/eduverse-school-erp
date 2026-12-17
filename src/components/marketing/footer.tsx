import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="bg-[#0B132B] text-slate-300 pt-16 pb-10 px-4 sm:px-6">
      <div className="max-w-[1320px] mx-auto grid sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5 font-extrabold text-xl text-white">
            <div className="h-9 w-9 rounded-xl bg-[#1769E8] text-white flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <span>EDUVERSE</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            Next-generation AI-first School ERP, LMS, Smart Classroom, Virtual Science Labs, Kids Studio, and Home Tutor Marketplace—unified on one secure platform.
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white">Products</h4>
          <ul className="space-y-2 text-slate-400">
            <li><a href="#products" className="hover:text-white">Eduverse ERP</a></li>
            <li><a href="#products" className="hover:text-white">Eduverse Master</a></li>
            <li><a href="#products" className="hover:text-white">Eduverse Labs</a></li>
            <li><a href="#products" className="hover:text-white">Eduverse Tutor</a></li>
            <li><a href="#products" className="hover:text-white">Eduverse Kids</a></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white">Solutions</h4>
          <ul className="space-y-2 text-slate-400">
            <li><a href="#solutions" className="hover:text-white">For Schools</a></li>
            <li><a href="#solutions" className="hover:text-white">For Teachers</a></li>
            <li><a href="#solutions" className="hover:text-white">For Students</a></li>
            <li><a href="#solutions" className="hover:text-white">For Parents</a></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white">Platform</h4>
          <ul className="space-y-2 text-slate-400">
            <li><Link href="/login" className="hover:text-white">Login / Live Demo</Link></li>
            <li><Link href="/register" className="hover:text-white">Register Account</Link></li>
            <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
            <li><a href="#book-demo" className="hover:text-white">Book a Demo</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} EDUVERSE. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link href="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-slate-300">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
