"use client";

import { useState } from "react";
import Image from "next/image";
import type { Exercise } from "@/types/workout";
import { cn } from "@/lib/utils";

const muscleGroupColors: Record<string, string> = {
  quads: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  glutes: "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
  hamstrings: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  calves: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  chest: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  back: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  shoulders: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  arms: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  core: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  "full-body": "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
};

const muscleGroupPlaceholderBg: Record<string, string> = {
  quads: "bg-blue-50 dark:bg-blue-950",
  glutes: "bg-pink-50 dark:bg-pink-950",
  hamstrings: "bg-purple-50 dark:bg-purple-950",
  calves: "bg-indigo-50 dark:bg-indigo-950",
  chest: "bg-red-50 dark:bg-red-950",
  back: "bg-teal-50 dark:bg-teal-950",
  shoulders: "bg-orange-50 dark:bg-orange-950",
  arms: "bg-amber-50 dark:bg-amber-950",
  core: "bg-emerald-50 dark:bg-emerald-950",
  "full-body": "bg-violet-50 dark:bg-violet-950",
};

interface ExerciseCardProps {
  exercise: Exercise;
  imageEntry?: { start?: string; end?: string };
}

export function ExerciseCard({ exercise, imageEntry }: ExerciseCardProps) {
  const hasStart = imageEntry?.start;
  const hasEnd = imageEntry?.end;
  const hasBothImages = hasStart && hasEnd;
  const [showEnd, setShowEnd] = useState(false);

  const currentImage = showEnd && hasEnd ? hasEnd : hasStart;

  return (
    <div className="px-4 py-3">
      <div className="flex gap-3">
        {/* Image or placeholder */}
        <div className="shrink-0">
          {currentImage ? (
            <div className="relative">
              <div className="relative aspect-square w-20 overflow-hidden rounded-lg sm:w-24">
                <Image
                  src={currentImage}
                  alt={exercise.name}
                  fill
                  sizes="(max-width: 640px) 80px, 96px"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              {hasBothImages && (
                <button
                  type="button"
                  onClick={() => setShowEnd(!showEnd)}
                  className="absolute -bottom-1 left-1/2 min-h-6 -translate-x-1/2 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm"
                >
                  {showEnd ? "Start" : "End"}
                </button>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "flex aspect-square w-20 items-center justify-center rounded-lg sm:w-24",
                muscleGroupPlaceholderBg[exercise.muscleGroup] ?? "bg-muted"
              )}
            >
              <span className={cn(
                "text-center text-[10px] font-semibold leading-tight px-1",
                muscleGroupColors[exercise.muscleGroup]?.split(" ").find(c => c.startsWith("text-")) ?? "text-muted-foreground"
              )}>
                {exercise.name}
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-base font-semibold leading-tight">{exercise.name}</p>
              <p className="shrink-0 text-sm font-bold text-primary">
                {exercise.sets} × {exercise.reps}
              </p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{exercise.tip}</p>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={cn(
              "inline-block rounded-md px-1.5 py-0.5 text-[10px] font-medium",
              muscleGroupColors[exercise.muscleGroup] ?? "bg-muted text-muted-foreground"
            )}>
              {exercise.muscleGroup}
            </span>
            <span className="text-xs text-muted-foreground">{exercise.restSeconds}s rest</span>
          </div>
        </div>
      </div>
    </div>
  );
}
