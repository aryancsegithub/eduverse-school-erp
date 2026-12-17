# EDUVERSE — Google Play Store Publishing Guide

## 1. Payment & Account Requirements
- **Google Play Console Developer Account**: **\$25 USD one-time registration fee** paid directly to Google.
- **Live HTTPS Backend**: Requires a deployed HTTPS domain for Next.js + PostgreSQL (e.g., `https://app.yourdomain.com`).
- **Signing Keystore**: Generate a release `.jks` keystore and never commit it to GitHub.

## 2. Store Listing Metadata
- **App Name**: `EDUVERSE`
- **Short Description**: Unified School ERP, LMS, Smart Classroom, Virtual Science Labs & Tutor Ecosystem.
- **Category**: `Education`
- **Privacy Policy URL**: `https://app.yourdomain.com/privacy`
- **Terms URL**: `https://app.yourdomain.com/terms`

## 3. Release Steps (Manual Approval Required)
1. Build signed `app-release.aab` via Android Studio or `./gradlew bundleRelease`.
2. Upload `.aab` to **Testing → Internal Testing** (or Closed Testing: 12 testers for 14 days for new personal developer accounts).
3. Complete **Data Safety**, **Content Rating**, **Target Audience**, and **App Access** (provide reviewer demo credentials).
4. Promote to **Production** after user approval.
