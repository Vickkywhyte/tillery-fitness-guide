"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { X, Circle, CheckCircle2 } from "lucide-react";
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
  isCompleted?: boolean;
  onToggleComplete?: () => void;
}

export function ExerciseCard({ exercise, imageEntry, isCompleted, onToggleComplete }: ExerciseCardProps) {
  const hasStart = !!imageEntry?.start;
  const hasEnd = !!imageEntry?.end;
  const hasBothImages = hasStart && hasEnd;
  const [showEnd, setShowEnd] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const currentImage = showEnd && hasEnd ? imageEntry?.end : hasStart ? imageEntry?.start : imageEntry?.end;

  return (
    <>
      <div className={cn("flex items-center", isCompleted && "opacity-60")}>
        {/* Check button (only when tracking) */}
        {onToggleComplete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete();
            }}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center"
            aria-label={isCompleted ? "Mark incomplete" : "Mark complete"}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-primary" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground/40" />
            )}
          </button>
        )}

        {/* Tappable card body opens modal */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={cn(
            "flex w-full min-h-11 gap-3 py-3 text-left transition-colors hover:bg-muted/50 active:bg-muted/70",
            onToggleComplete ? "pr-4" : "px-4",
          )}
        >
          {/* Thumbnail or placeholder */}
          <div className="shrink-0">
            {currentImage ? (
              <div className="relative aspect-square w-20 overflow-hidden rounded-lg sm:w-24">
                <Image
                  src={currentImage}
                  alt={exercise.name}
                  fill
                  sizes="(max-width: 640px) 80px, 96px"
                  className="object-cover"
                  loading="lazy"
                />
                {hasBothImages && (
                  <span className="absolute bottom-0.5 right-0.5 rounded bg-black/60 px-1 py-0.5 text-[9px] font-medium text-white">
                    {showEnd ? "End" : "Start"}
                  </span>
                )}
              </div>
            ) : (
              <div
                className={cn(
                  "flex aspect-square w-20 items-center justify-center rounded-lg sm:w-24",
                  muscleGroupPlaceholderBg[exercise.muscleGroup] ?? "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "text-center text-[10px] font-semibold leading-tight px-1",
                    muscleGroupColors[exercise.muscleGroup]
                      ?.split(" ")
                      .find((c) => c.startsWith("text-")) ?? "text-muted-foreground",
                  )}
                >
                  {exercise.name}
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <p className={cn("text-base font-semibold leading-tight", isCompleted && "line-through decoration-primary/40")}>
                  {exercise.name}
                </p>
                <p className="shrink-0 text-sm font-bold text-primary">
                  {exercise.sets} &times; {exercise.reps}
                </p>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                {exercise.tip}
              </p>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(
                  "inline-block rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                  muscleGroupColors[exercise.muscleGroup] ?? "bg-muted text-muted-foreground",
                )}
              >
                {exercise.muscleGroup}
              </span>
              <span className="text-xs text-muted-foreground">{exercise.restSeconds}s rest</span>
            </div>
          </div>
        </button>
      </div>

      {modalOpen && (
        <ExerciseModal
          exercise={exercise}
          imageEntry={imageEntry}
          hasBothImages={hasBothImages}
          showEnd={showEnd}
          onToggleImage={() => setShowEnd(!showEnd)}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

function ExerciseModal({
  exercise,
  imageEntry,
  hasBothImages,
  showEnd,
  onToggleImage,
  onClose,
}: {
  exercise: Exercise;
  imageEntry?: { start?: string; end?: string };
  hasBothImages: boolean;
  showEnd: boolean;
  onToggleImage: () => void;
  onClose: () => void;
}): React.ReactElement {
  const currentImage = showEnd && imageEntry?.end
    ? imageEntry.end
    : imageEntry?.start
      ? imageEntry.start
      : imageEntry?.end;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={exercise.name}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative z-10 w-full max-w-sm animate-in slide-in-from-bottom sm:animate-in sm:zoom-in-95 rounded-t-2xl sm:rounded-2xl bg-background pb-[env(safe-area-inset-bottom)] sm:pb-0">
        <div className="flex justify-end px-4 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-secondary"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4">
          {currentImage ? (
            <div className="relative aspect-square w-full overflow-hidden rounded-xl">
              <Image
                src={currentImage}
                alt={`${exercise.name}${hasBothImages ? (showEnd ? " — End position" : " — Start position") : ""}`}
                fill
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-cover"
                priority
              />
              {hasBothImages && (
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
                  {showEnd ? "End" : "Start"}
                </span>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "flex aspect-square w-full items-center justify-center rounded-xl",
                muscleGroupPlaceholderBg[exercise.muscleGroup] ?? "bg-muted",
              )}
            >
              <span
                className={cn(
                  "text-center text-lg font-semibold px-4",
                  muscleGroupColors[exercise.muscleGroup]
                    ?.split(" ")
                    .find((c) => c.startsWith("text-")) ?? "text-muted-foreground",
                )}
              >
                {exercise.name}
              </span>
            </div>
          )}

          {hasBothImages && (
            <div className="mt-3 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => { if (showEnd) onToggleImage(); }}
                className={cn(
                  "min-h-11 flex-1 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                  !showEnd
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                Start
              </button>
              <button
                type="button"
                onClick={() => { if (!showEnd) onToggleImage(); }}
                className={cn(
                  "min-h-11 flex-1 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                  showEnd
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                End
              </button>
            </div>
          )}
        </div>

        <div className="px-4 pb-5 pt-4 space-y-3">
          <div>
            <h3 className="text-xl font-semibold">{exercise.name}</h3>
            <div className="mt-1.5 flex items-center gap-3 text-sm">
              <span className="font-bold text-primary">
                {exercise.sets} &times; {exercise.reps} reps
              </span>
              <span className="text-muted-foreground">{exercise.restSeconds}s rest</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-xs font-medium",
                  muscleGroupColors[exercise.muscleGroup] ?? "bg-muted text-muted-foreground",
                )}
              >
                {exercise.muscleGroup}
              </span>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{exercise.tip}</p>
        </div>
      </div>
    </div>
  );
}
