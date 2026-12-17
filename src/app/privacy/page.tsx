import Link from "next/link";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <MarketingNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
        <p className="text-sm text-slate-500">Effective Date: 2026-12-16 · EDUVERSE</p>
        <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Data Ownership &amp; Tenant Isolation</h2>
          <p>
            Each institution&apos;s student, parent, staff, attendance, academic, and financial records are strictly isolated by school tenant ID. No school administrator can access another institution&apos;s private records.
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Child Data Protection &amp; Parental Consent</h2>
          <p>
            Student records and minors&apos; learning interactions (including Kids Studio for ages 3–8) are processed solely for educational delivery under institutional authorization and applicable Indian data protection requirements (DPDP Act). Student PII is never exposed through public APIs or QR verification codes.
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. AI Processing &amp; Safety</h2>
          <p>
            AI requests are scoped by user role and school tenant. Role assistants only query authorized database records and never fabricate institutional statistics.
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
