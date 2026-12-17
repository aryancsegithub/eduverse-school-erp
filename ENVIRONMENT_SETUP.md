# EDUVERSE AI — Environment Setup Guide

## 1. Prerequisites

- **Node.js**: v20.x+ (`v20.20.2` verified locally)
- **npm**: v10.x+ (`10.8.2` verified locally)
- **PostgreSQL**: v16+ (`18.6` Homebrew verified locally)
- **Redis** *(optional for local dev; required for distributed BullMQ workers in production)*: When `REDIS_URL` is omitted, the job queue service automatically uses a PostgreSQL-backed async worker adapter.

---

## 2. Environment Variables (`.env`)

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eduverse_ai?schema=public"

# Authentication & Security
AUTH_SECRET="replace-with-32-plus-char-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="EDUVERSE AI"
ENABLE_DEMO_ACCOUNTS="true"

# AI Provider (Gemini primary; graceful fallback if unset)
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"

# Background Jobs (Optional locally; uses DB queue fallback if empty)
REDIS_URL=""

# Object Storage (Optional locally; uses ./uploads/ if unset)
S3_ENDPOINT=""
S3_BUCKET=""
S3_ACCESS_KEY=""
S3_SECRET_KEY=""

# Payment Gateways (Sandbox/Test keys; never fakes success without verification)
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""

# Messaging Adapters (Log/Sandbox mode if unset)
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASS=""
```

---

## 3. Local Setup Commands (Available once Phase 2 Scaffold is Created)

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
