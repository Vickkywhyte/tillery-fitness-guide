"use client";

import { useState, useCallback, useEffect } from "react";
import {
  UtensilsCrossed,
  Flame,
  Beef,
  RefreshCw,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useMeals } from "@/hooks/useMeals";
import { SetupPrompt } from "@/components/setup-prompt";
import type { Meal, DayMeals } from "@/types/meal";
import type { MealCategory } from "@/lib/meal-library";
import { PageSkeleton } from "@/components/page-skeleton";
import { cn } from "@/lib/utils";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MEAL_SLOTS: { key: MealCategory; label: string }[] = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
  { key: "snack", label: "Snack" },
];

export default function MealsPage() {
  const { profile, isLoaded } = useProfile();
  const {
    mealPlan,
    getMealsForDate,
    swapMeal,
    regenerate,
    getAlternatives,
    isLoaded: mealsLoaded,
  } = useMeals(!!profile, profile?.dietPreference);

  const [selectedDayIndex, setSelectedDayIndex] = useState(() => {
    const d = new Date().getDay();
    return (d + 6) % 7;
  });

  const [swapOpen, setSwapOpen] = useState<{
    date: string;
    category: MealCategory;
    alternatives: Meal[];
  } | null>(null);

  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [showUpdated, setShowUpdated] = useState(false);
  const [expandedSlot, setExpandedSlot] = useState<MealCategory | null>(null);

  useEffect(() => {
    if (swapOpen) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [swapOpen]);

  const handleSwapOpen = useCallback(
    (date: string, category: MealCategory, currentId: string) => {
      const alts = getAlternatives(category, currentId, 3);
      setSwapOpen({ date, category, alternatives: alts });
    },
    [getAlternatives],
  );

  const handleSwapSelect = useCallback(
    (meal: Meal) => {
      if (!swapOpen) return;
      swapMeal(swapOpen.date, swapOpen.category, meal);
      setSwapOpen(null);
    },
    [swapOpen, swapMeal],
  );

  if (!isLoaded || !mealsLoaded) return <PageSkeleton />;

  if (!profile) {
    return (
      <div className="space-y-6 pb-28">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meals</h1>
          <p className="text-muted-foreground">Your daily meal suggestions.</p>
        </div>
        <SetupPrompt feature="meal suggestions" />
      </div>
    );
  }

  if (!mealPlan) return null;

  const selectedDate = mealPlan.days[selectedDayIndex]?.date ?? "";
  const dayMeals = getMealsForDate(selectedDate);

  const dailyCals = dayMeals
    ? (dayMeals.breakfast?.approxCalories ?? 0) +
      (dayMeals.lunch?.approxCalories ?? 0) +
      (dayMeals.dinner?.approxCalories ?? 0) +
      (dayMeals.snack?.approxCalories ?? 0)
    : 0;

  const dailyProtein = dayMeals
    ? (dayMeals.breakfast?.protein ?? 0) +
      (dayMeals.lunch?.protein ?? 0) +
      (dayMeals.dinner?.protein ?? 0) +
      (dayMeals.snack?.protein ?? 0)
    : 0;

  return (
    <div className="space-y-5 pb-28">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meals</h1>
          <p className="text-muted-foreground">Your weekly meal plan.</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => {
              if (confirmRegenerate) {
                regenerate();
                setConfirmRegenerate(false);
                setShowUpdated(true);
                setTimeout(() => setShowUpdated(false), 2000);
              } else {
                setConfirmRegenerate(true);
                setTimeout(() => setConfirmRegenerate(false), 3000);
              }
            }}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              confirmRegenerate
                ? "bg-destructive text-destructive-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
            )}
          >
            <RefreshCw className="h-4 w-4" />
            {confirmRegenerate ? "Confirm?" : "New Plan"}
          </button>
          {showUpdated && (
            <span className="text-xs font-medium text-primary animate-in fade-in">Plan updated ✓</span>
          )}
        </div>
      </div>

      {/* Day selector */}
      <div className="flex gap-1 overflow-x-auto">
        {mealPlan.days.map((day, i) => {
          const isToday =
            day.date === new Date().toISOString().split("T")[0];
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedDayIndex(i)}
              className={cn(
                "flex min-h-11 min-w-[3rem] flex-1 flex-col items-center justify-center rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                i === selectedDayIndex
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary",
                isToday && i !== selectedDayIndex && "ring-1 ring-primary/40",
              )}
            >
              <span>{DAY_NAMES[i]}</span>
              <span className="text-[10px] opacity-70">
                {day.date.split("-")[2]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Daily summary */}
      <div className="flex gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-lg bg-pink-950/30 px-3 py-2">
          <Flame className="h-4 w-4 text-pink-400" />
          <div>
            <p className="text-lg font-bold">{dailyCals}</p>
            <p className="text-xs text-muted-foreground">calories</p>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-2 rounded-lg bg-blue-950/30 px-3 py-2">
          <Beef className="h-4 w-4 text-blue-400" />
          <div>
            <p className="text-lg font-bold">{dailyProtein}g</p>
            <p className="text-xs text-muted-foreground">protein</p>
          </div>
        </div>
      </div>

      {/* Meal cards */}
      {dayMeals &&
        MEAL_SLOTS.map(({ key, label }) => {
          const meal = dayMeals[key as keyof DayMeals] as Meal | undefined;
          if (!meal) return null;
          const isExpanded = expandedSlot === key;
          return (
            <div
              key={key}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedSlot(isExpanded ? null : key)}
                className="flex w-full items-center justify-between p-4 text-left"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                  </p>
                  <p className="mt-0.5 font-semibold truncate">{meal.name}</p>
                  <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                    <span>{meal.approxCalories} cal</span>
                    <span>{meal.protein}g protein</span>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-border px-4 pb-4 pt-3">
                  <p className="text-sm text-muted-foreground">
                    {meal.description}
                  </p>
                  {meal.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {meal.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleSwapOpen(selectedDate, key, meal.id)
                    }
                    className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
                  >
                    <ArrowRight className="h-4 w-4" />
                    Swap meal
                  </button>
                </div>
              )}
            </div>
          );
        })}

      {/* Swap picker bottom sheet */}
      {swapOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div
            className="absolute inset-0"
            onClick={() => setSwapOpen(null)}
          />
          <div className="relative z-10 flex max-h-[80vh] w-full max-w-lg animate-in slide-in-from-bottom flex-col rounded-t-2xl bg-background">
            <div className="flex shrink-0 items-center justify-between px-5 pt-5 pb-3">
              <h3 className="font-semibold">Pick a replacement</h3>
              <button
                type="button"
                onClick={() => setSwapOpen(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              <div className="space-y-2">
                {swapOpen.alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => handleSwapSelect(alt)}
                    className="flex min-h-11 w-full items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <UtensilsCrossed className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{alt.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                        {alt.description}
                      </p>
                      <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                        <span>{alt.approxCalories} cal</span>
                        <span>{alt.protein}g protein</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
