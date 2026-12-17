"use client";

import { useEffect, useState, useCallback } from "react";
import type { Profile } from "@/types/profile";
import type { WeeklyPlan } from "@/types/workout";
import { generatePlan } from "@/lib/generate-plan";

const PLAN_KEY = "tillery-plan";
const PLAN_PROFILE_HASH_KEY = "tillery-plan-profile-hash";
const PLAN_REGEN_KEY = "tillery-plan-regen";

function hashProfile(p: Profile): string {
  const avoid = (p.avoidAreas ?? []).sort().join(",");
  return `${p.workoutDays}-${p.hasDumbbells}-${p.currentWeight}-${p.activityLevel ?? "moderate"}-${avoid}`;
}

export function usePlan(profile: Profile | null) {
  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!profile) {
      setIsLoaded(true);
      return;
    }

    const currentHash = hashProfile(profile);
    const storedHash = localStorage.getItem(PLAN_PROFILE_HASH_KEY);

    if (storedHash === currentHash) {
      try {
        const raw = localStorage.getItem(PLAN_KEY);
        if (raw) {
          setPlan(JSON.parse(raw));
          setIsLoaded(true);
          return;
        }
      } catch {
        // fall through to regenerate
      }
    }

    const newPlan = generatePlan(profile);
    localStorage.setItem(PLAN_KEY, JSON.stringify(newPlan));
    localStorage.setItem(PLAN_PROFILE_HASH_KEY, currentHash);
    setPlan(newPlan);
    setIsLoaded(true);
  }, [profile]);

  const regenerate = useCallback(() => {
    if (!profile) return;
    const prev = parseInt(localStorage.getItem(PLAN_REGEN_KEY) ?? "0", 10);
    const next = prev + 1;
    localStorage.setItem(PLAN_REGEN_KEY, String(next));
    const newPlan = generatePlan(profile, next);
    localStorage.setItem(PLAN_KEY, JSON.stringify(newPlan));
    localStorage.setItem(PLAN_PROFILE_HASH_KEY, hashProfile(profile));
    setPlan(newPlan);
  }, [profile]);

  return { plan, regenerate, isLoaded };
}
