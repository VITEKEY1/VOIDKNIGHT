# Mobile Packaging & Android Release Guide

Void Knight runs as a touch-first React + Kontra canvas SPA packaged for Android with **Capacitor 8** (`capacitor.config.json`, `appId: "com.voidknight.survivor.game"`, `webDir: "dist/client"`).

## Architecture Highlights
- **Offline Storage**: Dual-layer persistence in `src/game/storage.ts` mirroring `localStorage` with native Android `SharedPreferences` (`@capacitor/preferences`).
- **Native Bridge**: Hardware back button, lifecycle pause/resume (`@capacitor/app`), and tactile impacts (`@capacitor/haptics`) wired for Android WebView.
- **Advertising & UMP Consent (`src/game/ads.ts`)**:
  - **Web Preview**: Runs a 2-second rewarded ad simulation modal when not inside Capacitor native.
  - **Android Native**: Hard-locked to `@capacitor-community/admob` (never falls back to web simulation on native devices), with Google UMP GDPR consent (`requestConsentIfNeeded`, `canRequestAds`, and in-app `showPrivacyOptions()`).

## GitHub Actions APK / AAB Build (`.github/workflows/android-build.yml`)
Every push (or manual `workflow_dispatch`) builds `dist/client`, syncs Capacitor Android, sets portrait orientation and AdMob manifest metadata, generates launcher icons from `public/void-knight.jpg`, auto-increments `versionCode`, and uploads both `.apk` and `.aab` artifacts.

### Production Release Variables & Secrets
- **Repository Variables** (`Settings → Secrets and variables → Actions → Variables`):
  - `ADMOB_APP_ID`: Production AdMob App ID (`ca-app-pub-7043667546691051~2845047262`)
  - `ADMOB_REWARDED_ID`: Production Rewarded Ad Unit ID (`ca-app-pub-7043667546691051/7552477571`)
  - `ADMOB_INTERSTITIAL_ID`: Production Interstitial Ad Unit ID (`ca-app-pub-7043667546691051/5275769484`)
  - `ADMOB_REWARDED_INTERSTITIAL_ID`: Production Rewarded Interstitial Ad Unit ID (`ca-app-pub-7043667546691051/2629424840`)
  - `ADMOB_TESTING`: Defaults to `false` for Google Play release
  - Optional: `ANDROID_VERSION_CODE`, `ANDROID_VERSION_NAME` (auto-increments using `github.run_number` if omitted)
- **Repository Secrets** (`Settings → Secrets and variables → Actions → Secrets`):
  - `KEYSTORE_BASE64`, `KEY_ALIAS`, `KEY_PASSWORD`, `STORE_PASSWORD` (for signed `.aab` output)
