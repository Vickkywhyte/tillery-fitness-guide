# Tillery Fitness Guide — Build Plan

## Phase 1: Project Setup ✅
- Next.js 14 App Router, Tailwind CSS, shadcn/ui
- Bottom nav with Today / Plan / Progress / Meals tabs
- Warm color scheme, mobile-first responsive layout

## Phase 2: Onboarding Profile ✅
- Profile type (name, currentWeight, goalWeight, workoutDays, hasDumbbells)
- useProfile hook with localStorage persistence
- Onboarding form with mobile-optimized inputs
- Today page redirects to onboarding if no profile

## Phase 3: Workout Plan Engine ✅
- Exercise library (20+ bodyweight, 10+ dumbbell)
- Plan generator based on profile (3/4/5-day splits)
- usePlan hook with localStorage + profile-change detection
- Collapsible workout cards on Plan page

## Phase 4: Exercise Images ✅
- Fetch script pulling from wger.de open-source exercise API
- 48 images downloaded, 28 exercises with accurate matches (4 mismatches removed)
- ExerciseCard component with start/end image toggle, muscle-group colored placeholders
- Wired into Plan page collapsible workout cards

## Phase 5: Progress Tracking ✅
- Weight logging form with waist/note, localStorage persistence
- Weight-over-time line chart (recharts) with goal reference line
- Progress bar toward weight goal (% clamped 0-100)
- Weekly workout completion calendar with toggle
- Today page wired with real stat cards + "Mark workout complete" button
- Image retry: Dead Bug, Mountain Climber, Burpee not in wger — placeholders kept

## Phase 6: Meal Suggestions ✅
- Meal type definitions (Meal, DayMeals, MealPlan)
- Static meal library: 10 breakfasts, 10 lunches, 10 dinners, 8 snacks
- Meal plan generator: 7-day rotation, seeded shuffle, no repeat within 3 days
- useMeals hook with localStorage persistence and swap support
- Full Meals page with day selector, calorie/protein summary, expandable meal cards
- Swap picker bottom sheet with 3 alternatives per meal
- Today page updated with compact meal preview (breakfast/lunch/dinner + "View all" link)
## Phase 7: Final Polish & PWA Basics ✅
- Time-aware greeting on /today (morning/afternoon/evening)
- "Edit profile" settings button in /today header
- Loading skeleton component shown while hooks initialize
- Consistent card padding (p-4) and spacing (space-y-5) across all pages
- PWA manifest with terracotta theme, standalone display, start_url /today
- Generated 192px and 512px app icons (terracotta "TF")
- Apple web app metadata (capable, status bar, apple-touch-icon)
- Theme color meta tag
- Comprehensive README with setup, deploy, scripts, and data docs
- Verified: next.config is clean, no dev-only hacks, no unused deps
- Build passes with zero errors and zero warnings
- No environment variables needed
