"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/hooks/useProfile";
import type { Profile } from "@/types/profile";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, saveProfile, isLoaded } = useProfile();
  const isEditing = !!profile;

  const [name, setName] = useState("");
  const [currentWeight, setCurrentWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");
  const [workoutDays, setWorkoutDays] = useState(3);
  const [hasDumbbells, setHasDumbbells] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (isLoaded && profile && !prefilled) {
      setName(profile.name);
      setCurrentWeight(String(profile.currentWeight));
      setGoalWeight(String(profile.goalWeight));
      setWorkoutDays(profile.workoutDays);
      setHasDumbbells(profile.hasDumbbells);
      setPrefilled(true);
    }
  }, [isLoaded, profile, prefilled]);

  function handleCurrentWeightBlur() {
    if (currentWeight && !goalWeight) {
      setGoalWeight(String(Math.max(0, parseFloat(currentWeight) - 20)));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const p: Profile = {
      name: name.trim(),
      currentWeight: parseFloat(currentWeight),
      goalWeight: goalWeight ? parseFloat(goalWeight) : parseFloat(currentWeight) - 20,
      workoutDays,
      hasDumbbells,
    };
    saveProfile(p);
    router.push("/today");
  }

  const isValid = name.trim().length > 0 && currentWeight && parseFloat(currentWeight) > 0;

  if (!isLoaded) return null;

  return (
    <div className="pb-24">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {isEditing ? "Edit Your Profile" : "Welcome to Tillery 💪"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {isEditing
            ? "Update your details and we’ll adjust your plan."
            : "Let’s set up your profile so we can personalize your fitness plan."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
              Your name
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="given-name"
              placeholder="e.g. Tillery"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="currentWeight" className="mb-1.5 block text-sm font-medium">
                Current weight (lbs)
              </label>
              <input
                id="currentWeight"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="50"
                required
                placeholder="180"
                value={currentWeight}
                onChange={(e) => setCurrentWeight(e.target.value)}
                onBlur={handleCurrentWeightBlur}
                className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="goalWeight" className="mb-1.5 block text-sm font-medium">
                Goal weight (lbs)
              </label>
              <input
                id="goalWeight"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="50"
                placeholder="160"
                value={goalWeight}
                onChange={(e) => setGoalWeight(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label htmlFor="workoutDays" className="mb-1.5 block text-sm font-medium">
              Workout days per week
            </label>
            <div className="flex gap-2">
              {[3, 4, 5].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setWorkoutDays(d)}
                  className={`min-h-11 flex-1 rounded-lg border text-base font-medium transition-colors ${
                    workoutDays === d
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-foreground hover:border-primary/50"
                  }`}
                >
                  {d} days
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium">
              Do you have dumbbells at home?
            </span>
            <div className="flex gap-2">
              {[
                { label: "Yes", value: true },
                { label: "No", value: false },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setHasDumbbells(opt.value)}
                  className={`min-h-11 flex-1 rounded-lg border text-base font-medium transition-colors ${
                    hasDumbbells === opt.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-foreground hover:border-primary/50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </fieldset>

        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/80 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <button
            type="submit"
            disabled={!isValid}
            className="min-h-11 w-full rounded-lg bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {isEditing ? "Save Changes" : "Get Started"}
          </button>
        </div>
      </form>
    </div>
  );
}
