# EDUVERSE AI — API Documentation

All APIs are served under `/api/...` with JSON payloads, Zod validation, centralized error responses (`{ error: { code, message, details? } }`), and server-side RBAC + multi-tenant `schoolId` enforcement.

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Email/phone + password login; sets `HttpOnly` session cookie |
| `POST` | `/api/auth/demo` | Public | Instant sign-in to a labeled demo account (only when `ENABLE_DEMO_ACCOUNTS=true`) |
| `POST` | `/api/auth/logout` | Auth | Revokes current session & clears cookie |
| `GET` | `/api/auth/me` | Auth | Returns current user, active school, role, and permissions |
| `POST` | `/api/auth/register-tutor` | Public | Self-registration for Home Tutors |
| `POST` | `/api/auth/password-reset/request` | Public | Generates OTP/reset token |
| `POST` | `/api/auth/password-reset/confirm` | Public | Verifies token & updates password |

---

## 2. Platform Super Admin (`/api/v1/super-admin`)

| Method | Endpoint | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET/POST` | `/api/v1/super-admin/schools` | `SUPER_ADMIN` | List/register schools with initial admin & subscription |
| `PATCH` | `/api/v1/super-admin/schools/[id]` | `SUPER_ADMIN` | Activate/suspend school, update plan or feature flags |
| `GET` | `/api/v1/super-admin/analytics` | `SUPER_ADMIN` | Platform-wide schools, users, revenue, AI usage, system health |
| `GET` | `/api/v1/super-admin/audit-logs` | `SUPER_ADMIN` | Paginated platform audit logs |

---

## 3. School ERP & Academics (`/api/v1/...`)

- `GET/POST /api/v1/academics/years`, `/classes`, `/sections`, `/subjects`
- `GET/POST /api/v1/admissions` & `PATCH /api/v1/admissions/[id]` (approve -> enrolls student + generates `admissionNo`)
- `GET/POST /api/v1/students`, `GET/PATCH /api/v1/students/[id]`, `POST /api/v1/students/import` (CSV/Excel + duplicate check)
- `GET/POST /api/v1/staff` (teachers & staff)
- `GET/POST /api/v1/attendance` (bulk class marking, QR check-in, reports) & `GET/POST/PATCH /api/v1/leave-requests`
- `GET/POST /api/v1/timetable`, `/lesson-plans`, `/assignments`, `/assignments/[id]/submissions`
- `GET/POST /api/v1/exams`, `/exams/question-bank`, `/exams/marks`, `/exams/report-cards`
- `GET/POST /api/v1/certificates` & `GET /api/public/verify-certificate/[code]` (non-PII verification status)

---

## 4. Finance, Communication, HR & Operations

- `GET/POST /api/v1/finance/fee-structures`, `/invoices`, `/payments`, `/expenses`, `/reports`
- `POST /api/v1/finance/payments/verify` (Razorpay/Stripe signature verification — never marks paid without verified provider payload)
- `GET/POST /api/v1/communication/announcements`, `/messages`, `/notifications`, `/appointments`
- `GET/POST /api/v1/operations/transport`, `/library`, `/inventory`, `/visitors`, `/medical`, `/events`, `/tickets`
- `GET/POST /api/v1/hr/payroll`

---

## 5. AI Products, Analytics & Marketplace

- `POST /api/v1/ai/chat` — Unified role-scoped AI endpoint (`TUTOR`, `PRINCIPAL_AI`, `TEACHER_COPILOT`, `PARENT_AI`, `KIDS`)
- `GET/POST /api/v1/ai/documents` — Upload & index curriculum docs into RAG
- `GET /api/v1/ai/usage` — Token & cost usage metrics
- `GET/POST /api/v1/smart-classroom/sessions`, `/[id]/polls`, `/[id]/whiteboard`
- `GET/POST /api/v1/labs/experiments`, `/submissions`
- `GET/POST /api/v1/kids/progress`
- `GET/POST /api/v1/marketplace/tutors`, `/bookings`
- `GET /api/v1/analytics/overview`, `/early-warning`, `/export` (CSV/PDF)
- `GET /api/v1/jobs/[id]` — Background job status & progress
