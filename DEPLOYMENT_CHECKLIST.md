# EDUVERSE — Deployment Checklist & Rollback Plan

> **DO NOT DEPLOY AUTOMATICALLY** — Complete this checklist and obtain stakeholder approval before deploying.

---

## 1. Required Production Environment Variables
- `DATABASE_URL` (Separate production PostgreSQL instance — never use dev DB)
- `AUTH_SECRET` (32+ char cryptographically random secret)
- `NEXT_PUBLIC_APP_URL` (`https://your-domain.com`)
- `ENABLE_DEMO_ACCOUNTS="false"` (Disable demo shortcuts in production, or `"true"` only for dedicated demo environment)
- `GEMINI_API_KEY` & `GEMINI_MODEL="gemini-2.5-flash"`
- `REDIS_URL` (Production Redis for BullMQ & rate limiting)
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` / `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`

---

## 2. Build, Migration & Start Commands
```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm run start
```

## 3. Post-Deploy Verification
1. `GET https://your-domain.com/api/health` returns `200 OK` with `"database": "connected"`.
2. Verify HTTPS redirect and security headers (`X-Frame-Options: DENY`).
3. Verify `/login` and `/register` work with production DB.

## 4. Backup & Rollback Procedure
- **Database Backup**: Schedule daily `pg_dump` snapshots before any `prisma migrate deploy`.
- **Application Rollback**: Revert container/deployment tag to the previous known-good release; if a schema migration must be reversed, restore from the pre-deploy `pg_dump` snapshot.
