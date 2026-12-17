import type { DayMeals, Meal, MealPlan } from "@/types/meal";
import { getMealsByCategory, type MealCategory } from "./meal-library";

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807 + 0) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickWithNoRepeatWithin3(
  pool: Meal[],
  count: number,
  seed: number,
): Meal[] {
  const shuffled = seededShuffle(pool, seed);
  const result: Meal[] = [];

  for (let i = 0; i < count; i++) {
    const recent = result.slice(-3).map((m) => m.id);
    const pick = shuffled.find(
      (m) => !recent.includes(m.id) && !result.slice(i).some((r) => r === m),
    );
    result.push(pick ?? shuffled[i % shuffled.length]);
  }

  return result;
}

export function generateMealPlan(dietPreference?: string, extraSeed = 0): MealPlan {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const weekNumber = Math.ceil(
    ((now.getTime() - startOfYear.getTime()) / 86400000 +
      startOfYear.getDay() +
      1) /
      7,
  );
  const seed = now.getFullYear() * 100 + weekNumber + extraSeed * 7919;

  const diet = dietPreference ?? "none";
  const breakfasts = pickWithNoRepeatWithin3(getMealsByCategory("breakfast", diet), 7, seed);
  const lunches = pickWithNoRepeatWithin3(getMealsByCategory("lunch", diet), 7, seed + 1);
  const dinners = pickWithNoRepeatWithin3(getMealsByCategory("dinner", diet), 7, seed + 2);
  const snacks = pickWithNoRepeatWithin3(getMealsByCategory("snack", diet), 7, seed + 3);

  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));

  const days: DayMeals[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    return {
      date: iso,
      breakfast: stripCategory(breakfasts[i]),
      lunch: stripCategory(lunches[i]),
      dinner: stripCategory(dinners[i]),
      snack: stripCategory(snacks[i]),
    };
  });

  return { days };
}

function stripCategory(meal: Meal): Meal {
  return {
    id: meal.id,
    name: meal.name,
    description: meal.description,
    approxCalories: meal.approxCalories,
    protein: meal.protein,
    tags: meal.tags,
  };
}

export function getAlternatives(
  category: MealCategory,
  excludeId: string,
  count = 3,
  dietPreference?: string,
): Meal[] {
  const pool = getMealsByCategory(category, dietPreference).filter((m) => m.id !== excludeId);
  const seed = Date.now() % 2147483647;
  return seededShuffle(pool, seed).slice(0, count).map(stripCategory);
}
