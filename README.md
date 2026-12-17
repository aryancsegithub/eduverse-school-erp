<div align="center">
  <img src="public/icons/icon-512.png" alt="EDUVERSE Logo" width="88" />
  <h1>EDUVERSE — Unified School ERP, LMS &amp; Smart Learning Ecosystem</h1>
  <p>
    Multi-tenant School ERP, Student Information System, LMS, Smart Classroom, Virtual Science Labs, Kids Studio &amp; Home Tutor Marketplace — built with Next.js 15, TypeScript, Tailwind CSS v4, PostgreSQL, Prisma ORM, and Capacitor Android.
  </p>
</div>

---

## Project Showcase

### School ERP &amp; Principal Analytics Dashboard
<p align="center">
  <img src="public/images/erp-showcase.jpg" alt="EDUVERSE School ERP & Principal Analytics Dashboard" width="100%" />
</p>

### Mobile App (Capacitor Android), Virtual Science Labs &amp; Kids Studio
<p align="center">
  <img src="public/images/mobile-labs-showcase.jpg" alt="EDUVERSE Mobile App, Virtual Science Labs & Kids Studio" width="100%" />
</p>

### Our Mission — Connected Stakeholder Ecosystem
<p align="center">
  <img src="public/images/mission-student.jpg" alt="EDUVERSE Connected Learning Mission" width="100%" />
</p>

---

## Key Features

- **Multi-Tenant School ERP &amp; SIS**: Admissions -> transactional enrollment, CSV bulk import, duplicate student detection, Digital ID cards, QR-verified certificates, class-wise attendance, leave requests, HR payroll, library, transport, and visitor logs.
- **Academics, LMS &amp; Exams**: Timetable, lesson plans, homework &amp; online submissions, teacher grading, question bank, marks entry, and automated report card publishing.
- **Finance &amp; Verified Payments**: Fee structures, invoices, receipts, expenses, and cryptographic Razorpay/Stripe payment verification.
- **Role-Scoped AI Assistants &amp; RAG**: Principal AI (grounded SQL metrics), Teacher AI Copilot, Student AI Tutor (syllabus RAG with citations), and Parent AI Assistant.
- **5 Integrated Education Products**:
  1. **Eduverse ERP** (55+ Campus Workflows)
  2. **Eduverse Master** (Interactive HTML5 Smart Whiteboard &amp; Polls)
  3. **Eduverse Labs** (Interactive Ohm's Law, pH Titration &amp; Photosynthesis Simulations)
  4. **Eduverse Tutor** (24/7 Syllabus-Grounded Tutor)
  5. **Eduverse Kids** (Ages 3–8 English &amp; Hindi Tracing + Voice Phonics)
- **UX &amp; Mobile Readiness**: Light/Dark/System theme persistence, `Cmd+K` Global Search, Notification Center, `/settings` (English/Hindi, Accessibility, Sessions), `/calendar`, PWA (`manifest.webmanifest`), and Capacitor `android/` project (`com.eduverseai.app`).

---

## 6 Role-Based Portals

| Portal | Route | Capabilities |
| :--- | :--- | :--- |
| **Super Admin** | `/super-admin` | Multi-school SaaS, subscription plans, AI metering, audit logs |
| **Principal / School Admin** | `/admin` | Admissions, SIS, attendance, academics, finance, operations, Principal AI |
| **Teacher** | `/teacher` | Attendance, homework grading, exams, Smart Classroom, AI Copilot |
| **Student** | `/student` | Timetable, homework, report cards, AI Tutor, Virtual Labs, Kids Studio |
| **Parent** | `/parent` | Multi-child switcher, fee invoices/receipts, PTM, Parent AI, Home Tutors |
| **Home Tutor** | `/tutor` | Marketplace profile, availability, bookings &amp; session confirmation |

---

## Quick Start (Local Development)

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000` (and `/login` for the 1-click 6-Role Demo Portal or `/register` to create a new account).

### Verification
```bash
npm run typecheck
npm test
npm run build
```
