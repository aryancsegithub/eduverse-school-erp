import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <MarketingNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h1 className="text-3xl font-extrabold">Terms &amp; Conditions</h1>
        <p className="text-sm text-slate-500">Effective Date: 2026-12-16 · EDUVERSE</p>
        <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Authorized Institutional Use</h2>
          <p>
            EDUVERSE provides multi-tenant School ERP, LMS, and educational AI tools for authorized schools, faculty, students, parents, and verified tutors.
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Demo Accounts</h2>
          <p>
            Pre-signed-in demo portals use synthetic sample data for evaluation only. Production deployments must disable demo accounts (`ENABLE_DEMO_ACCOUNTS=false`).
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Payment &amp; Gateway Verification</h2>
          <p>
            Online fee payments require cryptographic verification from the configured payment gateway (Razorpay or Stripe) before receipts are issued.
          </p>
        </section>
        <Link href="/" className="inline-block text-sm font-bold text-[#1769E8] hover:underline">
          ← Back to Home
        </Link>
      </main>
      <MarketingFooter />
    </div>
  );
}
