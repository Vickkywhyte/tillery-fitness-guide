# Tillery Fitness Guide

A mobile-first personal fitness web app built for Tillery's 20 lb weight-loss, flat-tummy, and healthy home-workout journey. Track workouts, log meals, and watch your progress — all from your phone, no account required.

**Live app:** https://tillery-fitness-guide.vercel.app

## Features

- **Onboarding** — set up your profile (name, current weight, goal weight, workout days, dumbbell access)
- **Workout Plan** — auto-generated weekly splits (3/4/5-day) with 35 exercises and Start/End demonstration images
- **Per-Exercise Tracking** — check off exercises individually with a progress bar (X/6), auto-completes the day
- **Meal Suggestions** — 7-day rotating meal plan with 38 high-protein recipes; swap any meal with one tap
- **Progress Tracking** — log weight/waist daily, view trends on a chart, weekly calendar with partial indicators, This Week & This Month stats
- **Today Dashboard** — at-a-glance view of today's workout, meals, weight, and goal progress
- **In-App Guide** — step-by-step walkthrough of every feature, accessible from the Today tab
- **PWA Ready** — add to home screen on iOS/Android for a full-screen native app feel
- **Black & Pink Theme** — sleek dark aesthetic with vibrant rose-pink accent

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS with custom dark color scheme (black + pink)
- shadcn/ui components
- Recharts for data visualization
- Lucide React icons
- localStorage for all data (no backend required)

## How to Use Tillery's Guide

1. **Set up your profile** — enter your name, current weight, 20 lb goal, how many days you want to work out, and whether you have dumbbells.
2. **Check the Today tab** daily — see your workout, tap exercises to view proper form (Start/End positions), and check them off as you go.
3. **Follow the Plan tab** — your weekly split is generated based on your profile. Today's workout is highlighted.
4. **Log your weight** on the Progress tab — track trends on the chart and watch your goal bar fill up.
5. **Eat well with the Meals tab** — follow the 7-day meal plan or swap meals you don't like.
6. **Add to Home Screen** — iPhone: Safari Share → Add to Home Screen. Android: Chrome menu → Install app.

All data stays on your device. No login, no server, no tracking.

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
# Fetch paired images from free-exercise-db (primary source)
node scripts/fetch-free-exercise-db.mjs

# Fetch from wger.de API (secondary source)
node scripts/fetch-exercise-images.mjs

# Optimize to WebP, max 400px, quality cascade
node scripts/optimize-images.mjs

# Fix specific bad matches
node scripts/fix-image-matches.mjs
```

Requires `sharp` (listed as a devDependency).

## PWA Icons

To regenerate the app icons (black background, pink "TF" glyph):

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
| `tillery-progress` | Weight log, workout completions, exercise completions |
| `tillery-meals` | Generated 7-day meal plan |
| `tillery-meal-swaps` | User's meal swap overrides |

Data is personal and per-browser — it does not sync across devices. Clearing browser data will reset the app.
