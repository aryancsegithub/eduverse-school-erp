# EDUVERSE AI — Feature Matrix & Competitive Comparison

Reference benchmark: `https://skolarbot.com/` (studied via public product pages, portals, and demo structure).

---

## 1. Feature Comparison: Skolar Bot vs. EDUVERSE AI

| Capability Area | Skolar Bot (Reference) | EDUVERSE AI (Our Platform) | Key Improvements in EDUVERSE AI |
| :--- | :--- | :--- | :--- |
| **Architecture** | Single-DB ERP + LMS + AI | Modular Next.js App Router + PostgreSQL/pgvector + Prisma + BullMQ | Strict TypeScript, provider-independent AI & payment adapters, open API docs, full audit logs |
| **Multi-Tenancy & Super Admin** | School-level portals | Full multi-tenant SaaS + Super Admin portal (plans, feature flags, AI/API metering, health) | Built-in SaaS subscription lifecycle, per-school branding & feature toggles |
| **Role Portals** | Principal, Staff, Student, Parent | Super Admin, Principal/Admin, Teacher, Student, Parent, Home Tutor (6 portals) | Dedicated Home Tutor portal + multi-child Parent switcher + Staff/Accountant scoping |
| **School ERP Core** | 55+ modules (admissions, fees, attendance, timetable, transport) | Full CRUD ERP: Admissions, SIS, Attendance (QR/Biometric adapter), Timetable, Finance, HR, Library, Transport, Inventory, Visitors, Medical, Events | Duplicate student detection, CSV/Excel bulk import, QR visitor & digital ID/certificate verification |
| **Academics & LMS** | Lesson plans, diary, assignments, online tests, results | Curriculum, lesson plans, homework, submissions, question bank, paper builder, auto-evaluated objective tests, PDF report cards | Automated objective grading + term-over-term comparison + AI worksheet/paper generator |
| **AI Tutor** | Board/syllabus-tuned step-by-step tutor + transcripts | `pgvector` RAG grounded in school/board docs, step-by-step math/science, quizzes, revision notes, image/doc input, STT/TTS voice | Verifiable source citations, provider fallback, token/cost metering, rate limiting |
| **AI Smart Classroom** | AI Master smart board & live classes | Interactive HTML5 canvas whiteboard, live session room, real-time polls/quizzes, attendance, AI class summaries | Zero external plugin dependency for whiteboard/polls; unified with LMS attendance |
| **AI Kids Learning** | Skolar Kids (offline tracing, FLN, multi-language) | Ages 3–8 studio: English & Hindi tracing canvas, phonics, basic math, interactive stories, drawing pad, voice, offline cache, parent dashboard | Strict child-safe AI guardrails + unified parent progress tracking |
| **Virtual Science Labs** | AI Labs (NCERT virtual practicals + grading) | Interactive HTML5/Canvas simulations (Physics, Chemistry, Biology), observation tables, lab report generator, teacher grading | Live interactive parameter controls (voltage, pH, light/CO2) instead of static text |
| **Home Tutor Marketplace** | Not a primary unified portal | Full marketplace: tutor verification, subject/class/location search, availability, booking, online sessions, reviews, payouts | Built directly into the same auth & parent ecosystem |
| **Role AI Assistants** | Principal/Parent 24/7 AI assistants | Dedicated Principal, Teacher, Student, and Parent AI assistants with strict role/tenant data scoping | Grounded SQL metric queries for Principal; never fabricates numbers; AI vs. real metrics clearly badged |
| **Analytics & Early Warning** | Standard ERP reports | Interactive Recharts dashboards, at-risk early-warning indicators, PDF & Excel/CSV export | Clear visual separation between recorded facts and AI recommendations |
| **Pricing & Onboarding** | Custom quote via Book a Demo | Transparent tiered plans + instant pre-loaded multi-role demo + self-serve demo booking | Immediate evaluation + configurable school branding |

---

## 2. Module Implementation Checklist (High-Level)

- **Public Website**: Landing, Product Showcase, Role Solutions, Comparison, Pricing, Demo Booking, About, Contact, Docs, Privacy, Terms.
- **Auth & Security**: Login, Register, Password Reset, OTP/MFA ready, RBAC, Tenant Isolation, Rate Limiting, Audit Logs.
- **ERP & Operations**: Admissions, SIS, Attendance, Timetable, Exams, Finance, HR/Payroll, Transport, Library, Inventory, Visitors, Medical, Events, Support Tickets, School Website Builder.
- **AI Suite**: AI Tutor, AI Smart Classroom, AI Kids Tutor, AI Labs, Principal/Teacher/Parent AI Assistants, AI Academic Advisor & Early Warning.
- **Marketplace**: Home Tutor discovery, profiles, availability, bookings, sessions, reviews.
