# EDUVERSE — Android Setup Guide

- **Integration Method**: Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/app`, `@capacitor/network`, `@capacitor/status-bar`, `@capacitor/share`)
- **Package ID**: `com.eduverseai.app`
- **Min SDK**: 23 | **Compile & Target SDK**: 35 (`android/variables.gradle`)

## Prerequisites (Missing on Current Machine)
1. Install **Android Studio** (includes Android SDK, Platform Tools, and Emulator).
2. Set `ANDROID_HOME=$HOME/Library/Android/sdk` in `~/.zshrc`.

## Local Emulator Testing
```bash
# Terminal 1: Start Next.js + PostgreSQL backend
npm run dev

# Terminal 2: Sync & open in Android Studio (connects to 10.0.2.2:3000)
npx cap sync android
npx cap open android
```

## Production Release Build (`.aab`)
```bash
export CAPACITOR_SERVER_URL="https://app.yourdomain.com"
npx cap sync android
cd android
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```
