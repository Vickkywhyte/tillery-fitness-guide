"use client";

import { useEffect, useState, useCallback } from "react";
import type { DayMeals, Meal, MealPlan } from "@/types/meal";
import { generateMealPlan, getAlternatives } from "@/lib/generate-meals";
import type { MealCategory } from "@/lib/meal-library";

const MEALS_KEY = "tillery-meals";
const SWAPS_KEY = "tillery-meal-swaps";
const MEALS_DIET_KEY = "tillery-meals-diet";
const MEALS_REGEN_KEY = "tillery-meals-regen";

type SwapMap = Record<string, Partial<Record<MealCategory, Meal>>>;

function today(): string {
  return new Date().toISOString().split("T")[0];
}

export function useMeals(hasProfile: boolean, dietPreference?: string) {
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [swaps, setSwaps] = useState<SwapMap>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const diet = dietPreference ?? "none";

  useEffect(() => {
    if (!hasProfile) {
      setIsLoaded(true);
      return;
    }

    const storedDiet = localStorage.getItem(MEALS_DIET_KEY);
    const dietChanged = storedDiet !== null && storedDiet !== diet;

    let plan: MealPlan;
    try {
      const raw = localStorage.getItem(MEALS_KEY);
      plan = raw && !dietChanged ? JSON.parse(raw) : generateMealPlan(diet);
    } catch {
      plan = generateMealPlan(diet);
    }
    localStorage.setItem(MEALS_KEY, JSON.stringify(plan));
    localStorage.setItem(MEALS_DIET_KEY, diet);
    setMealPlan(plan);

    if (dietChanged) {
      localStorage.removeItem(SWAPS_KEY);
      setSwaps({});
    } else {
      try {
        const rawSwaps = localStorage.getItem(SWAPS_KEY);
        if (rawSwaps) setSwaps(JSON.parse(rawSwaps));
      } catch {
        // ignore
      }
    }

    setIsLoaded(true);
  }, [hasProfile, diet]);

  const getTodayMeals = useCallback((): DayMeals | null => {
    if (!mealPlan) return null;
    const iso = today();
    const day = mealPlan.days.find((d) => d.date === iso);
    if (!day) return mealPlan.days[0];

    const daySwaps = swaps[iso];
    if (!daySwaps) return day;

    return {
      ...day,
      ...(daySwaps.breakfast && { breakfast: daySwaps.breakfast }),
      ...(daySwaps.lunch && { lunch: daySwaps.lunch }),
      ...(daySwaps.dinner && { dinner: daySwaps.dinner }),
      ...(daySwaps.snack && { snack: daySwaps.snack }),
    };
  }, [mealPlan, swaps]);

  const swapMeal = useCallback(
    (date: string, category: MealCategory, newMeal: Meal) => {
      setSwaps((prev) => {
        const updated = {
          ...prev,
          [date]: { ...prev[date], [category]: newMeal },
        };
        localStorage.setItem(SWAPS_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const getMealsForDate = useCallback(
    (date: string): DayMeals | null => {
      if (!mealPlan) return null;
      const day = mealPlan.days.find((d) => d.date === date);
      if (!day) return null;

      const daySwaps = swaps[date];
      if (!daySwaps) return day;

      return {
        ...day,
        ...(daySwaps.breakfast && { breakfast: daySwaps.breakfast }),
        ...(daySwaps.lunch && { lunch: daySwaps.lunch }),
        ...(daySwaps.dinner && { dinner: daySwaps.dinner }),
        ...(daySwaps.snack && { snack: daySwaps.snack }),
      };
    },
    [mealPlan, swaps],
  );

  const regenerate = useCallback(() => {
    const prev = parseInt(localStorage.getItem(MEALS_REGEN_KEY) ?? "0", 10);
    const next = prev + 1;
    localStorage.setItem(MEALS_REGEN_KEY, String(next));
    const plan = generateMealPlan(diet, next);
    localStorage.setItem(MEALS_KEY, JSON.stringify(plan));
    localStorage.setItem(MEALS_DIET_KEY, diet);
    localStorage.removeItem(SWAPS_KEY);
    setMealPlan(plan);
    setSwaps({});
  }, [diet]);

  const getFilteredAlternatives = useCallback(
    (category: MealCategory, excludeId: string, count = 3) =>
      getAlternatives(category, excludeId, count, diet),
    [diet],
  );

  return {
    mealPlan,
    getTodayMeals,
    getMealsForDate,
    swapMeal,
    regenerate,
    getAlternatives: getFilteredAlternatives,
    isLoaded,
  };
}
