# Void Knight

A touch-first sci-fi roguelike survival game built with **React**, **TanStack Start (SPA)**, **Kontra**, and **Capacitor 8** for Android.

## Features
- **50-Chapter Story Campaign (5 Acts × 10 Chapters)** + **Endless Abyss Mode**
- **Bilingual UI & Story Archive (EN / TR)** with mission radio briefings and a lobby Codex
- **6 Playable Knight Classes** with weapon evolutions, Overclock tiers, Class Mastery, daily quests, and 7-day login rewards
- **Offline Dual-Layer Persistence** (`localStorage` + Capacitor `Preferences`)
- **Android Packaging & Monetization**: Ready for `@capacitor-community/admob` + Google UMP GDPR consent and automated `.apk`/`.aab` builds via GitHub Actions

## Development

```sh
npm install
npm run dev
```

## Verification & Build

```sh
npm test
npm run lint
npm run build
```

See `MOBILE.md` and `.env.example` for Android release signing and production AdMob configuration.
