"use client";

import { useEffect, useState, useCallback } from "react";
import type { ProgressState, WeightEntry, WorkoutCompletion, ExerciseCompletion } from "@/types/progress";

const STORAGE_KEY = "tillery-progress";

const EMPTY: ProgressState = { weights: [], completions: [], exerciseCompletions: [] };

function migrate(raw: ProgressState): ProgressState {
  return {
    weights: raw.weights ?? [],
    completions: raw.completions ?? [],
    exerciseCompletions: raw.exerciseCompletions ?? [],
  };
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(migrate(JSON.parse(raw)));
    } catch {
      // corrupted — start fresh
    }
    setIsLoaded(true);
  }, []);

  function persist(next: ProgressState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const addWeight = useCallback((entry: WeightEntry) => {
    setState((prev) => {
      const existing = prev.weights.filter((w) => w.date !== entry.date);
      const next = { ...prev, weights: [...existing, entry].sort((a, b) => a.date.localeCompare(b.date)) };
      persist(next);
      return next;
    });
  }, []);

  const toggleCompletion = useCallback((workoutId: string, date: string) => {
    setState((prev) => {
      const idx = prev.completions.findIndex((c) => c.date === date && c.workoutId === workoutId);
      let completions: WorkoutCompletion[];
      if (idx >= 0) {
        completions = [...prev.completions];
        completions[idx] = { ...completions[idx], completed: !completions[idx].completed };
      } else {
        completions = [...prev.completions, { date, workoutId, completed: true }];
      }
      const next = { ...prev, completions };
      persist(next);
      return next;
    });
  }, []);

  const toggleExerciseCompletion = useCallback(
    (workoutId: string, exerciseId: string, date: string) => {
      setState((prev) => {
        const idx = prev.exerciseCompletions.findIndex(
          (c) => c.date === date && c.workoutId === workoutId && c.exerciseId === exerciseId,
        );
        let exerciseCompletions: ExerciseCompletion[];
        if (idx >= 0) {
          exerciseCompletions = [...prev.exerciseCompletions];
          exerciseCompletions[idx] = {
            ...exerciseCompletions[idx],
            completed: !exerciseCompletions[idx].completed,
          };
        } else {
          exerciseCompletions = [
            ...prev.exerciseCompletions,
            { date, workoutId, exerciseId, completed: true },
          ];
        }
        const next = { ...prev, exerciseCompletions };
        persist(next);
        return next;
      });
    },
    [],
  );

  const isExerciseCompleted = useCallback(
    (workoutId: string, exerciseId: string, date: string): boolean => {
      return state.exerciseCompletions.some(
        (c) => c.date === date && c.workoutId === workoutId && c.exerciseId === exerciseId && c.completed,
      );
    },
    [state],
  );

  const getCompletedExerciseCount = useCallback(
    (workoutId: string, date: string): number => {
      return state.exerciseCompletions.filter(
        (c) => c.date === date && c.workoutId === workoutId && c.completed,
      ).length;
    },
    [state],
  );

  const getCompletionsForDate = useCallback(
    (date: string) => state.completions.filter((c) => c.date === date),
    [state],
  );

  const getExerciseCompletionsForDate = useCallback(
    (date: string) => state.exerciseCompletions.filter((c) => c.date === date && c.completed),
    [state],
  );

  return {
    state,
    addWeight,
    toggleCompletion,
    toggleExerciseCompletion,
    isExerciseCompleted,
    getCompletedExerciseCount,
    getCompletionsForDate,
    getExerciseCompletionsForDate,
    isLoaded,
  };
}
