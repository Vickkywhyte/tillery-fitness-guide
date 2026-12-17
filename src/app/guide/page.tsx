"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  User,
  CalendarDays,
  Dumbbell,
  TrendingUp,
  UtensilsCrossed,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GuideSection {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  content: React.ReactNode;
}

const sections: GuideSection[] = [
  {
    icon: User,
    title: "Setting Up Your Profile",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          When you first open the app, you&apos;ll set up your profile: your name,
          current weight, goal weight (20 lb loss target), how many days per week
          you want to work out (3, 4, or 5), and whether you have dumbbells.
        </p>
        <p>
          You&apos;ll also set three personalization preferences:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Activity level</strong> — from &quot;Mostly sitting&quot; to
            &quot;Very active.&quot; Lower levels get reduced reps and no
            high-impact moves like jump squats or burpees.
          </li>
          <li>
            <strong>Areas to avoid</strong> — optionally mark knees, lower back,
            shoulders, or wrists. Exercises that stress those areas are filtered
            out of your plan.
          </li>
          <li>
            <strong>Dietary preference</strong> — choose Vegetarian, No seafood,
            or No dairy to filter your meal suggestions accordingly.
          </li>
        </ul>
        <p>
          The app uses all of this to generate a personalized workout plan and
          meal plan, and to track your progress toward your goal.
        </p>
        <p>
          To edit your profile later, tap the <strong>gear icon</strong> in the
          top-right corner of the Today tab. You can update your weight, change
          workout days, or toggle dumbbell access anytime. Changing your profile
          automatically regenerates your workout plan.
        </p>
      </div>
    ),
  },
  {
    icon: CalendarDays,
    title: "Today Tab",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          Your daily dashboard shows today&apos;s workout, meals, weight, and goal
          progress at a glance.
        </p>
        <p>
          <strong>Exercises:</strong> Tap the workout summary to expand and see all
          exercises. Tap any exercise to open a detail view with <strong>Start</strong> and{" "}
          <strong>End</strong> position images showing proper form. Use the toggle
          to switch between positions.
        </p>
        <p>
          <strong>Check off exercises:</strong> Tap the circle next to each exercise
          to mark it done. A progress bar shows your count (e.g., 4/6). When all
          exercises are checked, the workout is automatically marked complete.
        </p>
        <p>
          You can also tap <strong>Mark Workout Complete</strong> to complete the
          whole day at once, independent of individual exercise checkoffs.
        </p>
      </div>
    ),
  },
  {
    icon: Dumbbell,
    title: "Plan Tab",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          View your full weekly workout split. Each day shows the focus area
          (e.g., Upper Body, Lower Body, Core &amp; Full-Body) and the number of
          exercises.
        </p>
        <p>
          Today&apos;s workout is highlighted with a pink ring and a{" "}
          <strong>Today</strong> badge, and it&apos;s auto-expanded so you can see
          the exercises right away.
        </p>
        <p>
          Tap any other day to expand it and preview its exercises. Tap an
          exercise for the full detail modal with form images.
        </p>
        <p>
          Your plan regenerates automatically whenever your profile changes (e.g.,
          switching from 3 to 5 workout days, or toggling dumbbells).
        </p>
      </div>
    ),
  },
  {
    icon: TrendingUp,
    title: "Progress Tab",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong>Log your weight</strong> daily using the form at the top. You can
          also add an optional waist measurement and note.
        </p>
        <p>
          The <strong>goal progress bar</strong> shows how far you&apos;ve come
          toward your 20 lb target. The <strong>weight chart</strong> plots your
          entries over time with a dashed goal line.
        </p>
        <p>
          The <strong>weekly calendar</strong> shows workout completions. Completed
          days show a check; partially completed days (some exercises checked) show
          a fraction like 2/6. Tap a day to toggle its completion.
        </p>
        <p>
          <strong>This Week</strong> and <strong>This Month</strong> summary cards
          show your total workouts, exercises completed, and weight change for the
          period.
        </p>
      </div>
    ),
  },
  {
    icon: UtensilsCrossed,
    title: "Meals Tab",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          A 7-day rotating meal plan with high-protein, calorie-conscious recipes.
          Each day includes breakfast, lunch, dinner, and a snack with calorie and
          protein counts.
        </p>
        <p>
          <strong>Swap any meal:</strong> Tap a meal to open the swap picker, which
          shows 3 alternative options in the same category. Your swaps are saved
          and persist across sessions.
        </p>
        <p>
          Use the day selector at the top to browse the full week. The Today tab
          also shows a compact preview of today&apos;s meals.
        </p>
      </div>
    ),
  },
  {
    icon: Smartphone,
    title: "Add to Home Screen & Privacy",
    content: (
      <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong>iPhone:</strong> Open the app in Safari, tap the{" "}
          <strong>Share</strong> button (square with arrow), then tap{" "}
          <strong>Add to Home Screen</strong>.
        </p>
        <p>
          <strong>Android:</strong> Open in Chrome, tap the three-dot menu, then
          tap <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
        </p>
        <p>
          The app will launch full-screen like a native app, with the pink theme
          and no browser chrome.
        </p>
        <p className="rounded-lg border border-border bg-secondary/50 p-3">
          <strong>Privacy:</strong> All your data (profile, workouts, meals,
          progress) is saved locally on your device using browser storage. No
          account is required, nothing is sent to a server, and your data never
          leaves your phone. Clearing your browser data will reset the app.
        </p>
      </div>
    ),
  },
];

export default function GuidePage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="space-y-6 pb-28">
      <div>
        <Link
          href="/today"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Today
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          Tillery&apos;s Fitness Guide
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your personal home workout &amp; nutrition companion
        </p>
      </div>

      <div className="space-y-2">
        {sections.map((section, i) => {
          const isOpen = openIndex === i;
          const Icon = section.icon;
          return (
            <div
              key={section.title}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/50"
              >
                <Icon className="h-5 w-5 shrink-0 text-primary" />
                <span className="flex-1 text-sm font-semibold">
                  {section.title}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              {isOpen && <div className="px-4 pb-4">{section.content}</div>}
            </div>
          );
        })}
      </div>

      <Link
        href="/today"
        className="flex min-h-11 w-full items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Back to Today
      </Link>
    </div>
  );
}
