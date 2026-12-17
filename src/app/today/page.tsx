"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, ChevronDown, Dumbbell, Scale, Target, UtensilsCrossed, ArrowRight, Settings, BookOpen } from "lucide-react";
import { ExerciseCard } from "@/components/exercise-card";
import { exerciseImageMap } from "@/lib/exercise-image-map";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { usePlan } from "@/hooks/usePlan";
import { useMeals } from "@/hooks/useMeals";
import { today } from "@/lib/date-utils";
import { PageSkeleton } from "@/components/page-skeleton";
import { cn } from "@/lib/utils";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function TodayPage() {
  const router = useRouter();
  const { profile, isLoaded } = useProfile();
  const {
    state,
    toggleCompletion,
    toggleExerciseCompletion,
    isExerciseCompleted,
    getCompletedExerciseCount,
    getCompletionsForDate,
    isLoaded: progressLoaded,
  } = useProgress();
  const { plan } = usePlan(profile);
  const { getTodayMeals, isLoaded: mealsLoaded } = useMeals(!!profile, profile?.dietPreference);

  useEffect(() => {
    if (isLoaded && !profile) router.replace("/onboarding");
  }, [isLoaded, profile, router]);

  if (!isLoaded || !progressLoaded || !mealsLoaded || !profile) {
    return isLoaded && !profile ? null : <PageSkeleton />;
  }

  const todayMeals = getTodayMeals();

  const startWeight = profile.currentWeight;
  const goalWeight = profile.goalWeight;
  const latestWeight = state.weights.length > 0 ? state.weights[state.weights.length - 1].weight : startWeight;
  const totalToLose = startWeight - goalWeight;
  const lost = startWeight - latestWeight;
  const progressPct = totalToLose > 0 ? Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100))) : 0;

  const todayStr = today();
  const dayOfWeek = new Date().getDay();
  const dayIndex = (dayOfWeek + 6) % 7;
  const todayWorkout = plan && dayIndex < plan.workouts.length ? plan.workouts[dayIndex] : null;
  const todayCompletions = getCompletionsForDate(todayStr);
  const isWorkoutComplete = todayWorkout
    ? todayCompletions.some((c) => c.workoutId === todayWorkout.id && c.completed)
    : false;

  return (
    <div className="space-y-5 pb-28">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {getGreeting()}, {profile.name}!
          </h1>
          <p className="text-sm text-muted-foreground">Here&apos;s your fitness snapshot for today.</p>
        </div>
        <div className="mt-1 flex shrink-0 items-center gap-1.5">
          <Link
            href="/guide"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
            aria-label="User guide"
          >
            <BookOpen className="h-4 w-4" />
          </Link>
          <Link
            href="/onboarding"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Edit profile"
          >
            <Settings className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard icon={Scale} label="Weight" value={`${latestWeight}`} unit="lbs" />
        <StatCard icon={Target} label="Progress" value={`${progressPct}%`} unit={`of ${totalToLose > 0 ? totalToLose : 0} lb goal`} />
        <StatCard
          icon={Dumbbell}
          label="Today"
          value={isWorkoutComplete ? "Done" : todayWorkout ? "Pending" : "Rest"}
          unit={todayWorkout?.focus ?? "day"}
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <TodayWorkoutCard
        todayWorkout={todayWorkout}
        isWorkoutComplete={isWorkoutComplete}
        onToggle={() => todayWorkout && toggleCompletion(todayWorkout.id, todayStr)}
        todayStr={todayStr}
        toggleExerciseCompletion={toggleExerciseCompletion}
        isExerciseCompleted={isExerciseCompleted}
        completedCount={todayWorkout ? getCompletedExerciseCount(todayWorkout.id, todayStr) : 0}
        onAutoComplete={(workoutId: string) => {
          const alreadyComplete = todayCompletions.some((c) => c.workoutId === workoutId && c.completed);
          if (!alreadyComplete) toggleCompletion(workoutId, todayStr);
        }}
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Today&apos;s Meals</h2>
          <Link
            href="/meals"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {todayMeals ? (
          <div className="space-y-2.5">
            {(["breakfast", "lunch", "dinner"] as const).map((slot) => {
              const meal = todayMeals[slot];
              if (!meal) return null;
              return (
                <div key={slot} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{meal.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {meal.approxCalories} cal · {meal.protein}g protein
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No meal plan yet. Check the Meals tab.
          </p>
        )}
      </div>
    </div>
  );
}

function TodayWorkoutCard({
  todayWorkout,
  isWorkoutComplete,
  onToggle,
  todayStr,
  toggleExerciseCompletion,
  isExerciseCompleted,
  completedCount,
  onAutoComplete,
}: {
  todayWorkout: import("@/types/workout").Workout | null;
  isWorkoutComplete: boolean;
  onToggle: () => void;
  todayStr: string;
  toggleExerciseCompletion: (workoutId: string, exerciseId: string, date: string) => void;
  isExerciseCompleted: (workoutId: string, exerciseId: string, date: string) => boolean;
  completedCount: number;
  onAutoComplete: (workoutId: string) => void;
}) {
  const [showExercises, setShowExercises] = useState(false);
  const prevCompleted = useRef(completedCount);

  useEffect(() => {
    if (!todayWorkout) return;
    const total = todayWorkout.exercises.length;
    if (completedCount === total && prevCompleted.current < total) {
      onAutoComplete(todayWorkout.id);
    }
    prevCompleted.current = completedCount;
  }, [completedCount, todayWorkout, onAutoComplete]);

  if (!todayWorkout) {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="p-4">
          <h2 className="mb-2 font-semibold">Today&apos;s Workout</h2>
          <p className="text-sm text-muted-foreground">Rest day — you&apos;ve earned it!</p>
        </div>
      </div>
    );
  }

  const total = todayWorkout.exercises.length;
  const exPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="p-4">
        <h2 className="mb-2 font-semibold">Today&apos;s Workout</h2>
        <button
          type="button"
          onClick={() => setShowExercises(!showExercises)}
          className="flex w-full items-center justify-between text-left"
        >
          <p className="text-sm text-muted-foreground">
            {todayWorkout.focus} — {total} exercises, ~{todayWorkout.estimatedMinutes} min
          </p>
          <ChevronDown
            className={cn(
              "ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              showExercises && "rotate-180",
            )}
          />
        </button>

        {/* Exercise progress bar */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${exPct}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            {completedCount}/{total}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-base font-semibold transition-colors",
            isWorkoutComplete
              ? "bg-primary/15 text-primary"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {isWorkoutComplete ? (
            <>
              <Check className="h-5 w-5" />
              Workout Complete!
            </>
          ) : (
            "Mark Workout Complete"
          )}
        </button>
      </div>

      {showExercises && (
        <div className="border-t border-border">
          <ul className="divide-y divide-border">
            {todayWorkout.exercises.map((ex) => (
              <li key={ex.id}>
                <ExerciseCard
                  exercise={ex}
                  imageEntry={exerciseImageMap[ex.id]}
                  isCompleted={isExerciseCompleted(todayWorkout.id, ex.id, todayStr)}
                  onToggleComplete={() =>
                    toggleExerciseCompletion(todayWorkout.id, ex.id, todayStr)
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  unit: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4", className)}>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{unit}</p>
    </div>
  );
}
