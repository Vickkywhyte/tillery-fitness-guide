# Tillery Fitness Guide

A mobile-first personal fitness web app for tracking workouts, meals, and weight-loss progress.

## Features

- **Onboarding** — set up your profile (name, weight, goal, workout days, equipment)
- **Workout Plan** — auto-generated weekly splits (3/4/5-day) with 35 exercises and demonstration images
- **Meal Suggestions** — 7-day rotating meal plan with 38 high-protein recipes; swap any meal with one tap
- **Progress Tracking** — log weight, view trends on a chart, track weekly workout completions
- **Today Dashboard** — at-a-glance view of today's workout, meals, weight, and goal progress
- **PWA Ready** — add to home screen on iOS/Android for a native app feel

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS with custom warm color scheme
- shadcn/ui components
- Recharts for data visualization
- Lucide React icons
- localStorage for all data (no backend required)

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app redirects to the onboarding flow on first visit.

## Build & Production

```bash
npm run build
npm start
```

## Deploy to Vercel

Push to a GitHub repo and import it on [vercel.com/new](https://vercel.com/new). No environment variables are needed — the app is fully client-side with localStorage.

Alternatively, install the Vercel CLI and run:

```bash
npx vercel
```

## Image Scripts

Exercise images are pre-optimized in `public/exercises/`. If you need to refresh them:

```bash
# Fetch from wger.de API and match to the exercise library
node scripts/fetch-exercise-images.mjs

# Optimize to WebP, max 400px, quality cascade
node scripts/optimize-images.mjs

# Retry synonym-based matching for missing exercises
node scripts/retry-missing-images.mjs
```

Requires `sharp` (already listed as a devDependency).

## PWA Icons

To regenerate the app icons:

```bash
node scripts/generate-icons.mjs
```

## Data Storage

All user data is stored in the browser's localStorage:

| Key | Contents |
|-----|----------|
| `tillery-profile` | User profile (name, weights, preferences) |
| `tillery-plan` | Generated weekly workout plan |
| `tillery-plan-profile-hash` | Hash for detecting profile changes |
| `tillery-progress` | Weight log and workout completions |
| `tillery-meals` | Generated 7-day meal plan |
| `tillery-meal-swaps` | User's meal swap overrides |

Data is personal and per-browser — it does not sync across devices. Clearing browser data will reset the app.
# tillery-fitness-guide
