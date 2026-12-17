# EDUVERSE AI — Implementation Roadmap

This roadmap breaks down the development of **EDUVERSE AI** into 10 disciplined, verifiable phases. Each phase ends with testing, documentation updates, and a `PROJECT_PROGRESS.md` checkpoint.

---

## Phase 1: Research, Project Audit & Architecture Planning (Current)
- **Goals**: Inspect workspace, verify local toolchain, research `skolarbot.com`, design multi-tenant database & system architecture, define feature matrix & API contracts.
- **Deliverables**: `PROJECT_PROGRESS.md`, `IMPLEMENTATION_ROADMAP.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `FEATURE_MATRIX.md`, `API_DOCUMENTATION.md`, `ENVIRONMENT_SETUP.md`, `CHANGELOG.md`.
- **Exit Criteria**: All 8 planning documents complete and architecture sequence presented.

## Phase 2: Project Foundation, Auth, Multi-Tenancy, RBAC & Public Site
- **Goals**: Scaffold Next.js (App Router, TypeScript strict), Tailwind CSS, shadcn/ui, Lucide, Recharts. Set up PostgreSQL + Prisma ORM with initial core tenant/auth schema, migrations, and demo seed. Implement secure cookie/JWT session auth, password hashing (`argon2`/`bcryptjs`), server-side RBAC, multi-tenant isolation (`schoolId` scoping), audit logging, centralized error handling, and Zod validation. Build the configurable branding public marketing website (Landing, Features, Portals, Comparison, Pricing, Demo Booking, About, Contact, Docs, Privacy, Terms) + Login/Register/Forgot-Password.
- **Exit Criteria**: Auth, tenant isolation, and RBAC unit/integration tests pass; public site + login + demo switcher render cleanly.

## Phase 3: School ERP Core — Students, Staff, Classes, Admissions & Attendance
- **Goals**: Implement Academic Years, Classes & Sections, Subjects, Admissions (public/internal enquiry, application tracking, approval -> student enrollment & ID generation), Student Information System (profiles, parents, emergency contacts, transfers, digital ID card & certificates with QR verification), Staff/Teacher management, and Attendance (daily, class-wise, teacher attendance, leave requests & approval, QR attendance & biometric/RFID adapter). Include CSV/Excel import & duplicate student detection.
- **Exit Criteria**: End-to-end admission -> enrollment -> attendance workflow tested with tenant isolation.

## Phase 4: Academic Management — Timetable, Assignments, Exams & Results
- **Goals**: Build Timetable builder, Curriculum & Lesson Planning, Homework & Assignments (creation, file attachments, student submissions, teacher grading), Examination Management (exam scheduling, question bank, question paper builder, objective auto-evaluation, marks entry, grading scales, term comparison, result publishing, PDF report cards).
- **Exit Criteria**: Teacher creates homework -> Student submits -> Teacher grades -> Exam marks -> Report card verified in DB.

## Phase 5: Finance, Communication, HR & Operations
- **Goals**:
  - **Finance**: Fee categories, fee structures, installments, invoice generation, fee collection, fines, discounts, scholarships, receipts, refunds, expenses, financial reports, Razorpay & Stripe payment adapters (with verified webhook/callback handling).
  - **Communication**: Announcements, notifications, parent-teacher messaging, parent-teacher appointment scheduling, Email/SMS/WhatsApp adapters, templates.
  - **HR & Operations**: Employee records, payroll, duty allocation, Transport (vehicles, routes, GPS adapter), Library (books, issue/return), Inventory/Procurement, QR Visitor Management, Medical Room, School Events, Facility Maintenance, Support Tickets.
- **Exit Criteria**: Transactional fee invoice & sandbox payment flow, library/transport CRUD, and messaging verified.

## Phase 6: Role-Based Portals & Dashboards
- **Goals**: Complete all 6 dedicated portals with real DB-backed widgets, pagination, filtering, sorting, search, dark/light mode, and multilingual (English/Hindi) support:
  1. **Super Admin Portal** (schools, subscriptions, revenue, platform analytics, AI/API usage, system health, audit logs, feature flags)
  2. **School Admin / Principal Portal** (school overview, ERP modules, reports, AI assistant)
  3. **Teacher Portal** (my classes, attendance, homework, exams, lesson plans, AI copilot)
  4. **Student Portal** (timetable, subjects, homework, online exams, results, materials, badges/gamification, offline workspace, AI tutor)
  5. **Parent Portal** (multi-child switcher, attendance, performance, homework, fees/receipts, messaging, AI parent assistant)
  6. **Home Tutor Portal** (registration, verification, subjects, availability, enquiries, bookings, sessions, reviews, payouts)
- **Exit Criteria**: Every role portal navigates with zero dead links and 100% live DB data.

## Phase 7: AI Core, RAG Pipeline & Role-Based AI Assistants
- **Goals**: Build provider-independent `AIService` (Gemini API primary + graceful fallback), token/usage tracking, rate limiting, `pgvector` document ingestion & chunking pipeline, OCR/document text extraction, and 4 role-scoped AI Assistants:
  - **Principal AI Assistant** (grounded NL queries over real school SQL metrics—never hallucinated)
  - **Teacher AI Copilot** (lesson plans, question papers, worksheets, announcements, class analysis)
  - **Student AI Tutor** (board/class/chapter-grounded step-by-step explanations, math/science solver, quizzes, revision notes, voice STT/TTS adapters, image question input)
  - **Parent AI Assistant** (child performance, attendance, fee dues, homework summary)
- **Exit Criteria**: Role/tenant boundaries enforced in RAG & SQL tool calls; usage logged in `AIUsage`.

## Phase 8: AI Education Products — Smart Classroom, Kids Tutor, AI Labs & Marketplace
- **Goals**:
  - **AI Smart Classroom**: Interactive HTML5 canvas whiteboard, presentation workspace, live class sessions, real-time polls/quizzes, attendance, AI lesson summaries.
  - **AI Kids Tutor (Ages 3–8)**: Child-safe strict guardrails, interactive alphabet/number tracing canvas, phonics, vocabulary, basic math, interactive stories, drawing pad, English & Hindi voice interaction, offline-capable local storage sync, parent progress view.
  - **AI Labs**: Interactive HTML5/Canvas/SVG virtual science simulations (Physics: Ohm's Law, Pendulum/Optics; Chemistry: Acid-Base Titration/pH; Biology: Cell/Microscope & Photosynthesis) with NCERT practicals, observation tables, report generation, and teacher grading.
  - **Home Tutor Marketplace**: Discovery with subject/class/location filters, tutor profiles, availability, booking, session management, reviews.
- **Exit Criteria**: All 4 products interactive, persisted to shared DB, and tested.

## Phase 9: Advanced Analytics, Predictive Insights, Integrations & Background Jobs
- **Goals**: Interactive Recharts analytics dashboards (attendance trends, academic comparisons, fee collection, revenue/expenses, teacher workload, engagement, at-risk early-warning indicators clearly separated from recorded metrics), PDF & Excel/CSV exports, School Website Builder, Data Backup/Restore, and BullMQ/Redis (+ DB queue fallback) workers for bulk imports, bulk report cards, AI document indexing, and notifications.
- **Exit Criteria**: Background jobs process asynchronously with status tracking; exports and analytics verified.

## Phase 10: Testing, Optimization, Security Hardening & Final Release
- **Goals**: Full Vitest unit/integration suite (including all 10 realistic E2E scenarios, tenant-isolation tests, RBAC tests, payment verification tests), Playwright UI/responsive tests, security audit (CSRF/XSS/SQLi/rate-limit/headers), `API_DOCUMENTATION.md` & `CHANGELOG.md` finalization, and deployment readiness check.
- **Exit Criteria**: All tests pass after final edit; `PROJECT_PROGRESS.md` at 100%.
