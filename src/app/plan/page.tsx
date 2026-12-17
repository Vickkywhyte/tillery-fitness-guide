"use client";

import { useState } from "react";
import { ChevronDown, Clock, Dumbbell, RefreshCw } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { usePlan } from "@/hooks/usePlan";
import { ExerciseCard } from "@/components/exercise-card";
import { SetupPrompt } from "@/components/setup-prompt";
import { PageSkeleton } from "@/components/page-skeleton";
import { exerciseImageMap } from "@/lib/exercise-image-map";
import type { Workout } from "@/types/workout";
import { cn } from "@/lib/utils";

export default function PlanPage() {
  const { profile, isLoaded: profileLoaded } = useProfile();
  const { plan, regenerate, isLoaded: planLoaded } = usePlan(profile);
  const [showUpdated, setShowUpdated] = useState(false);

  if (!profileLoaded) return <PageSkeleton />;

  if (!profile) {
    return (
      <div className="space-y-6 pb-28">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workout Plan</h1>
          <p className="text-muted-foreground">Build and manage your weekly training schedule.</p>
        </div>
        <SetupPrompt feature="workout plan" />
      </div>
    );
  }

  if (!planLoaded || !plan) return <PageSkeleton />;

  const dayOfWeek = new Date().getDay();
  const todayDayIndex = (dayOfWeek + 6) % 7;

  return (
    <div className="space-y-6 pb-28">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workout Plan</h1>
        <p className="text-muted-foreground">
          Your {plan.workouts.length}-day split for week {plan.weekNumber}.
        </p>
      </div>

      <div className="space-y-3">
        {plan.workouts.map((workout, i) => (
          <WorkoutCard key={workout.id} workout={workout} isToday={i === todayDayIndex} />
        ))}
      </div>

      <RegenerateButton onRegenerate={() => {
        regenerate();
        setShowUpdated(true);
        setTimeout(() => setShowUpdated(false), 2000);
      }} />
      {showUpdated && (
        <p className="text-center text-sm font-medium text-primary animate-in fade-in">Plan updated ✓</p>
      )}
    </div>
  );
}

function WorkoutCard({ workout, isToday }: { workout: Workout; isToday: boolean }) {
  const [open, setOpen] = useState(isToday);

  return (
    <div className={cn(
      "overflow-hidden rounded-xl border bg-card",
      isToday ? "border-primary/50 ring-1 ring-primary/20" : "border-border",
    )}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Dumbbell className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold leading-tight">{workout.dayLabel}</p>
            {isToday && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                Today
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{workout.focus}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {workout.estimatedMinutes}m
          </span>
          <span>{workout.exercises.length} ex</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </button>

      {open && (
        <div className="border-t border-border">
          <ul className="divide-y divide-border">
            {workout.exercises.map((ex) => (
              <li key={ex.id}>
                <ExerciseCard
                  exercise={ex}
                  imageEntry={exerciseImageMap[ex.id]}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function RegenerateButton({ onRegenerate }: { onRegenerate: () => void }) {
  const [confirming, setConfirming] = useState(false);

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    onRegenerate();
    setConfirming(false);
  }

  return (
    <div className="flex flex-col items-center gap-2 pt-2">
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
          confirming
            ? "border-destructive bg-destructive/10 text-destructive"
            : "border-border text-muted-foreground hover:text-foreground"
        )}
      >
        <RefreshCw className="h-4 w-4" />
        {confirming ? "Tap again to confirm" : "Regenerate Plan"}
      </button>
      {confirming && (
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="text-xs text-muted-foreground underline"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
