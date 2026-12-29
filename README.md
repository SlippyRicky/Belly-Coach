<div align="center">

# Belly Coach — 15-Minute Daily Guide

**A hands-free, progressive 14-week daily core routine built as an offline-ready Progressive Web App (PWA) for mobile.**

[![Deploy to GitHub Pages](https://github.com/SlippyRicky/Belly-Coach/actions/workflows/deploy.yml/badge.svg)](https://github.com/SlippyRicky/Belly-Coach/actions/workflows/deploy.yml)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Offline_Ready-10B981)

**[Open Live App](https://slippyricky.github.io/Belly-Coach/)**

<br />

<img src="docs/screenshot-home.png" alt="Belly Coach mobile home screen" width="320" />

</div>

---

## Features

- **7 distinct stationary daily sessions (~13–19 min, always ≤ 20 min)** — Combines deep-core bracing, strength/mobility, and **Tai Chi / Chair Tai Chi** routines across Monday–Sunday (backed by habit-formation cue stability), anchored by two quiet opening rituals (*Stomach Pull-in* and *Tai Chi Dan Tian Breathing*), plus a 3-minute **Morning minimum** option.
- **Visual stick-figure diagrams & active muscles** — Every exercise includes a 2-position SVG diagram (`Start → Action`) with highlighted active muscle groups alongside a toggleable **Visual / Steps** panel in the player.
- **Continuous 14-week progression + Athletic Logic paper** — Every week scales holds, reps, and rest density from *Foundation* (Weeks 1–2) through *Advanced* (Weeks 11–14). Tap the **📖** intensity badge on the Home screen to read the 2-page science & progression guide.
- **Hands-free floor workout player** — Wall-clock deadline timers (immune to background throttling), automatic phase transitions (`Get Ready` → `Hold`/`Go` → `Rest`), and an *Up next* preview in the final 10 seconds.
- **Audio cues, haptics & bilingual TTS** — Speaker-friendly Web Audio tones, vibration cues, and natural English / French (`EN` ↔ `FR`) spoken guidance with idiomatic French sports vocabulary, a Replay button, and a language-filtered voice selector.
- **Android-ready & offline-first** — Uses Screen Wake Lock to keep the display on during sessions, saves progress automatically so interrupted sessions can resume, supports manual completion check-off (for walks or golf rounds), and caches all assets via Service Worker for offline use.
- **No APK / Play Store needed** — Installs directly from Chrome over HTTPS as a standalone Home Screen app, making it compatible with corporate MDM-managed phones.

---

## Weekly Routine & 14-Week Progression

### 7-Day Stationary Split

| Day | Focus | Quiet Opener | Session |
| :--- | :--- | :--- | :--- |
| **Monday** | Deep core, planks & pelvic control | Stomach pull-in | Deep Core |
| **Tuesday** | Tai Chi flow, waist rotation & single-leg balance | Tai Chi Dan Tian | Tai Chi Flow |
| **Wednesday** | Posterior chain, glutes & standing strength | Stomach pull-in | Strength |
| **Thursday** | Chair Tai Chi, obliques & lateral hips | Tai Chi Dan Tian | Chair Tai Chi |
| **Friday** | Core endurance & lower abs | Stomach pull-in | Endurance |
| **Saturday** | Tai Chi horse stance, legs & hip hinge | Tai Chi Dan Tian | Tai Chi Power |
| **Sunday** | Recovery, glutes, balance & golf rotation | Stomach pull-in | Balance & Golf |

### Progression Tiers

| Weeks | Tier | Adaptation |
| :--- | :--- | :--- |
| **1 – 2** | Foundation | Baseline sets, holds, and generous rests (~13–16 min) |
| **3 – 5** | Building | Gradual hold and rep increases + `-4s` rest trim at Week 4+ (~13–17 min) |
| **6 – 10** | Intermediate | Higher holds/reps + `-7s` shorter rests at Week 7+ (~14–19 min) |
| **11 – 14** | Advanced | Peak holds (`40s` planks / `45s` wall sits / `40s` horse stance) + `-10s` shorter rests (~15–19.3 min, always ≤ 20 min) |

---

## Install on Phone

### Android (Google Chrome — Recommended)

1. Open **[https://slippyricky.github.io/Belly-Coach/](https://slippyricky.github.io/Belly-Coach/)** in **Google Chrome**.
2. Tap the **Install** banner inside the app (or tap **⋮ → Add to Home screen → Install app**).
3. Launch **Belly Coach** from your Home Screen — it runs full-screen and works offline.

> **Tip for the best Android voice quality:**
> Go to **Settings → General management → Text-to-speech output → Preferred engine**, select **Speech Recognition and Synthesis from Google**, and download the English/French voice data packs. Then open **🔊 Voice → Test voice** in the app.

### iPhone / iPad (Safari)

1. Open the live URL in **Safari**.
2. Tap **Share** (square with arrow) → **Add to Home Screen**.

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD build & deploy
├── docs/screenshot-home.png       # Mobile preview screenshot
├── public/
│   ├── icons/                     # SVG + 192px & 512px maskable/any PNG icons
│   ├── manifest.webmanifest       # PWA install manifest
│   └── sw.js                      # Service worker template (precached at build time)
├── src/
│   ├── components/
│   │   ├── AthleticLogicModal.tsx # 2-page science & progression guide modal
│   │   ├── ErrorBoundary.tsx      # Recovery UI for unexpected runtime errors
│   │   ├── ExerciseDiagram.tsx    # 2-frame SVG stick-figure & muscle diagrams
│   │   └── Player.tsx             # Hands-free wall-clock timer & workout player
│   ├── data/
│   │   └── exercises.ts           # 37 exercises (EN/FR), 7 daily cores & progression
│   ├── lib/
│   │   └── audio.ts               # Web Audio cues, haptics, TTS & Wake Lock helpers
│   ├── App.tsx                    # Home screen, week/day selector & settings
│   ├── index.css                  # Tailwind CSS + mobile touch/viewport defaults
│   └── main.tsx                   # App mount + Service Worker registration
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts                 # Relative base path + SW precache injection plugin
```

---

## Local Development & Deployment

```bash
# Install dependencies
yarn install

# Start local dev server
yarn dev

# Type-check and build for production
yarn typecheck
yarn build

# Preview the production build locally
yarn preview
```

### GitHub Pages Deployment

The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds `./dist` on every push to `main` and publishes it automatically via GitHub Actions. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.

---

## License

[MIT](LICENSE)
