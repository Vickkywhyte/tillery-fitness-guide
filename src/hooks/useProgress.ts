"use client";

import { useEffect, useState, useCallback } from "react";
import type { ProgressState, WeightEntry, WorkoutCompletion } from "@/types/progress";

const STORAGE_KEY = "tillery-progress";

const EMPTY: ProgressState = { weights: [], completions: [] };

export function useProgress() {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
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

  const getCompletionsForDate = useCallback(
    (date: string) => state.completions.filter((c) => c.date === date),
    [state],
  );

  return { state, addWeight, toggleCompletion, getCompletionsForDate, isLoaded };
}
