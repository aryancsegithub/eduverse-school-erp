# EDUVERSE — Changelog

## [1.3.0] - 2026-12-16 (Production Readiness Audit)
### Added
- `/api/health` endpoint verifying PostgreSQL connectivity without exposing secrets.
- HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`.
- Sliding-window rate limiter (`src/server/security/rate-limit.ts`) on login, password reset, and AI chat.
- Password reset API (`/api/auth/password-reset`) using `OtpToken` and session invalidation.
- Legal pages (`/privacy`, `/terms`) linked from `footer.tsx`.
- Audit & deployment docs: `PRODUCTION_AUDIT.md`, `SECURITY_AUDIT.md`, `PERFORMANCE_AUDIT.md`, `DEPLOYMENT_CHECKLIST.md`, `TESTING_REPORT.md`.
- Added `tests/security-audit.test.ts`.

## [1.2.0] - 2026-12-16 (Master Enhancements)
### Added
- Global Light/Dark/System theme system (`AppPreferencesProvider`, anti-flash script, navbar & portal toggles, `User.preferences` DB persistence).
- Global Search (`Cmd+K` / `Ctrl+K`) via `/api/v1/search` with recent searches and permission-aware results.
- Notification Center (`NotificationBell` + `/api/v1/notifications`).
- Personalized Settings (`/settings`) with Profile, Appearance, English/Hindi Localization, Text Size, Reduced Motion, Notification settings, Password update & Active Session management (`/api/v1/user/preferences`, `/api/v1/user/sessions`).
- Floating Unified AI Assistant (`FloatingAIAssistant`) across portals.
- Unified Calendar (`/calendar`, `/api/v1/calendar`) & Gamification/Student Intelligence (`/api/v1/gamification`).
- Added `tests/enhancements.test.ts`.

## [1.1.0] - 2026-12-16
### Changed & Added
- Recreated `skolarbot.com` visual design system and all 13 homepage sections under `src/components/marketing/` using `EDUVERSE` branding (without `AI` in the brand lockup).
- Added generated editorial photo (`/images/mission-student.jpg`) and exact `OUR MISSION` glassmorphism + SVG dotted connector layout.
- Added `What Each Plan Includes` matrix table, `One record, not five / Grounded, not generic / Live in a week` About section, `Don't just read about it. Click around inside it.` Live Demo, and `Day 1..7` Onboarding labels.
- Added PWA `manifest.webmanifest`, native mobile bottom tab bar in `PortalShell`, and `/api/public/demo-requests`.

## [1.0.0] - 2026-12-15 (Phases 6–10)
### Added
- Super Admin sub-pages (`/super-admin/schools`, `/super-admin/plans`, `/super-admin/audit`) & `/api/v1/super-admin/schools`.
- Provider-independent `AIService` (`src/server/ai/ai-service.ts`) with Gemini API + grounded fallback + `AIUsage` metering.
- RAG pipeline (`src/server/ai/rag.ts`), `/api/v1/ai/documents`, `/api/v1/ai/chat`, and 4 Role AI Assistants (`/student/ai-tutor`, `/teacher/ai-copilot`, `/parent/ai-assistant`, `/admin/analytics`).
- AI Smart Classroom (`/teacher/smart-classroom`, `/api/v1/smart-classroom`).
- AI Virtual Science Labs (`/student/labs`, `/api/v1/labs`).
- AI Kids Studio Ages 3–8 (`/student/kids`, `/api/v1/kids/progress`).
- Home Tutor Marketplace (`/parent/tutors`, `/tutor/bookings`, `/api/v1/marketplace`).
- Background job queue (`src/server/jobs/queue.ts`) and `tests/e2e-workflows.test.ts`.

## [0.5.0] - 2026-12-15 (Phase 5)
### Added
- Finance, Verified Payment Adapter, Communication, HR Payroll & Operations.

## [0.4.0] - 2026-12-15 (Phase 4)
### Added
- Timetable, Lesson Plans, Homework/Submissions, Exams, Question Bank & Report Cards.

## [0.3.0] - 2026-12-15 (Phase 3)
### Added
- Academic Structure, Admissions -> Enrollment, SIS + CSV Import, Staff, QR Certificates & Attendance.

## [0.2.0] - 2026-12-15 (Phase 2)
### Added
- Next.js 15 App Router + TypeScript strict + Prisma + PostgreSQL 18.6 + Auth/RBAC + 6 Role Portals.

## [0.1.0] - 2026-12-15 (Phase 1)
### Added
- Repository audit, `skolarbot.com` research, and 8 architecture/planning documents.
