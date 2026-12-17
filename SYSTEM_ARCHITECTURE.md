# EDUVERSE AI — System Architecture

## 1. Architectural Principles

1. **Single Unified Database, Shared Identity**: All ERP, LMS, Finance, AI Products, and Home Tutor Marketplace modules share one PostgreSQL database via Prisma ORM.
2. **Strict Multi-Tenant Isolation**: Every school-scoped table carries `schoolId`. All API handlers resolve `TenantContext` from the verified session and enforce `schoolId` filtering at the service/repository layer—never trusting client-supplied `schoolId` for non-Super-Admin roles.
3. **Server-Side RBAC**: Permissions are checked on every API route and Server Action via `requirePermission(session, permission)` before any database read or write.
4. **Provider-Independent AI & Integrations**: AI (Gemini primary), Payments (Razorpay, Stripe), Storage (S3-compatible + local dev), Messaging (Email, SMS, WhatsApp), and Queues (BullMQ/Redis + DB fallback) sit behind clean TypeScript interfaces.
5. **No Synchronous Heavy Work in UI Requests**: Bulk imports, bulk report cards, and RAG document indexing run via the background job queue with status tracking.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Next.js App Router Frontend (React + TypeScript + Tailwind + shadcn/ui)"]
        Public["Public Marketing Site & Demo Portal"]
        Portals["6 Role Portals (Super Admin, Principal, Teacher, Student, Parent, Home Tutor)"]
        AIProducts["AI Products (Tutor, Smart Classroom, Kids 3-8, Virtual Labs, Marketplace)"]
    end

    subgraph Edge["Security & Request Pipeline"]
        Auth["Session Auth + MFA/OTP + RBAC Guard"]
        Tenant["Tenant Isolation Context (schoolId)"]
        Val["Zod Input Validation & Rate Limiter"]
    end

    subgraph Core["Modular Backend Services (src/server/modules/*)"]
        ERP["ERP Core (Admissions, SIS, Attendance, HR, Ops)"]
        LMS["Academic & LMS (Timetable, Homework, Exams, Report Cards)"]
        Fin["Finance (Fees, Invoices, Razorpay/Stripe, Expenses)"]
        AI["AI Service Layer (Gemini + Fallback + RAG + Usage Metering)"]
        Analytics["Analytics & Exports (Metrics, Early Warning, PDF/CSV)"]
    end

    subgraph Data["Data, Cache & Async"]
        PG[("PostgreSQL + pgvector (Prisma ORM)")]
        Queue["BullMQ / Redis (with DB Queue Fallback)"]
        S3["S3-Compatible Object Storage (Local/S3)"]
    end

    Client --> Edge
    Edge --> Core
    Core --> PG
    Core --> Queue
    Core --> S3
    Queue --> Core
```

---

## 3. Directory Structure (Planned)

```text
src/
├── app/
│   ├── (public)/              # Marketing site, pricing, demo, about, contact, legal
│   ├── (auth)/                # Login, register, forgot-password, OTP/MFA
│   ├── (portal)/              # Authenticated role-based shell
│   │   ├── super-admin/       # Platform Super Admin portal
│   │   ├── admin/             # School Admin / Principal portal
│   │   ├── teacher/           # Teacher portal
│   │   ├── student/           # Student portal + AI Tutor + AI Labs + Kids
│   │   ├── parent/            # Parent portal
│   │   └── tutor/             # Home Tutor portal & marketplace
│   └── api/                   # Versioned REST/JSON route handlers
│       ├── auth/
│       ├── v1/
│       │   ├── schools/
│       │   ├── students/
│       │   ├── attendance/
│       │   ├── academics/
│       │   ├── exams/
│       │   ├── finance/
│       │   ├── communication/
│       │   ├── hr-ops/
│       │   ├── ai/
│       │   ├── marketplace/
│       │   ├── analytics/
│       │   └── jobs/
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   ├── layout/                # Sidebar, Header, Breadcrumbs, Theme/Locale toggle
│   ├── charts/                # Recharts wrappers
│   ├── ai/                    # AI Chat, Smart Classroom Canvas, Kids Tracing, Virtual Labs
│   └── shared/                # DataTable, Pagination, FileUpload, Empty/Error states
├── server/
│   ├── auth/                  # Session, password hashing, RBAC, tenant guard
│   ├── db/                    # Prisma client, transaction helpers, pagination helpers
│   ├── ai/                    # Provider interface, Gemini provider, RAG, prompts, guardrails
│   ├── integrations/          # Razorpay, Stripe, Email, SMS, WhatsApp, S3, STT/TTS
│   ├── jobs/                  # BullMQ / DB queue adapter & workers
│   └── modules/               # Domain services (admissions, finance, exams, etc.)
└── lib/                       # Zod schemas, formatters, i18n dictionaries (en/hi), constants
```

---

## 4. Multi-Tenancy & RBAC Model

- **Platform Role**: `SUPER_ADMIN` (manages `School` records, `Subscription` plans, feature flags, platform health, audit logs).
- **School-Scoped Roles** (via `UserSchoolMembership`):
  - `SCHOOL_ADMIN` / `PRINCIPAL`: Full school-level read/write within their `schoolId`.
  - `TEACHER`: Assigned classes/subjects, attendance, homework, exams, marks, lesson plans, parent messaging, AI Teacher Copilot.
  - `STUDENT`: Own profile, timetable, homework, online exams, results, materials, AI Tutor, AI Labs, AI Kids.
  - `PARENT`: Linked children only (`ParentStudentLink`), attendance, progress, homework, fee invoices/payments, messaging, AI Parent Assistant.
  - `STAFF` / `ACCOUNTANT` / `LIBRARIAN`: Scoped operational permissions.
- **Ecosystem Role**: `HOME_TUTOR` (profile, verification, availability, bookings, sessions, payouts; can also be linked to a school or independent).

---

## 5. AI Safety, RAG & Fallback Architecture

1. **Tenant & Role Scoping**: Every RAG vector query filters `AIDocumentChunk` by `schoolId` (or `isGlobalCurriculum = true`) and `classLevel`/`subject`. Role assistants (Principal/Teacher/Parent/Student) execute parameterized Prisma queries scoped to `session.schoolId` and `session.userId`—the LLM never writes raw SQL or accesses unauthorized records.
2. **Kids Safety (Ages 3–8)**: Dedicated system prompt + strict topic allowlist + profanity/PII filter + age-appropriate vocabulary.
3. **Graceful Fallback**: If `GEMINI_API_KEY` is missing or the provider errors/rate-limits, the `AIService` returns a structured, non-crashing fallback response (e.g., syllabus-indexed local search + clear status indicator) and logs the event without fabricating school statistics.
4. **Metering**: Every AI call records `promptTokens`, `completionTokens`, `costEstimate`, `model`, `feature`, `schoolId`, and `userId` in `AIUsage`.
