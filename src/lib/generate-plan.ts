import type { Profile } from "@/types/profile";
import type { Exercise, Workout, WeeklyPlan } from "@/types/workout";
import { exerciseLibrary, type CatalogExercise, type MuscleGroup } from "./exercise-library";

const EXERCISES_PER_WORKOUT = 6;
const REPS_MIN = 10;
const REPS_MAX = 15;
const SETS = 3;
const REST_SECONDS = 35;
const AVG_WORK_SECONDS = 40;

type FocusDef = { label: string; focus: string; groups: MuscleGroup[] };

const SPLIT_3: FocusDef[] = [
  { label: "Day 1", focus: "Full Body A", groups: ["quads", "chest", "back", "core", "glutes", "shoulders"] },
  { label: "Day 2", focus: "Full Body B", groups: ["hamstrings", "glutes", "arms", "core", "back", "quads"] },
  { label: "Day 3", focus: "Full Body A", groups: ["quads", "chest", "back", "core", "calves", "full-body"] },
];

const SPLIT_4: FocusDef[] = [
  { label: "Day 1", focus: "Upper Body", groups: ["chest", "back", "shoulders", "arms", "core"] },
  { label: "Day 2", focus: "Lower Body", groups: ["quads", "glutes", "hamstrings", "calves", "core"] },
  { label: "Day 3", focus: "Full Body", groups: ["quads", "chest", "back", "glutes", "shoulders", "full-body"] },
  { label: "Day 4", focus: "Core & Conditioning", groups: ["core", "full-body", "glutes", "calves"] },
];

const SPLIT_5: FocusDef[] = [
  { label: "Day 1", focus: "Push", groups: ["chest", "shoulders", "arms", "core"] },
  { label: "Day 2", focus: "Pull", groups: ["back", "arms", "shoulders", "core"] },
  { label: "Day 3", focus: "Legs", groups: ["quads", "glutes", "hamstrings", "calves"] },
  { label: "Day 4", focus: "Core & Conditioning", groups: ["core", "full-body", "glutes"] },
  { label: "Day 5", focus: "Full Body", groups: ["quads", "chest", "back", "glutes", "shoulders", "full-body"] },
];

function getSplit(days: number): FocusDef[] {
  if (days === 4) return SPLIT_4;
  if (days === 5) return SPLIT_5;
  return SPLIT_3;
}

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

function pickExercises(
  groups: MuscleGroup[],
  available: CatalogExercise[],
  count: number,
  seed: number,
): CatalogExercise[] {
  const picked: CatalogExercise[] = [];
  const usedIds = new Set<string>();

  for (const group of groups) {
    if (picked.length >= count) break;
    const pool = seededShuffle(
      available.filter((e) => e.muscleGroup === group && !usedIds.has(e.id)),
      seed + group.length,
    );
    if (pool.length > 0) {
      picked.push(pool[0]);
      usedIds.add(pool[0].id);
    }
  }

  if (picked.length < count) {
    const remaining = seededShuffle(
      available.filter((e) => !usedIds.has(e.id)),
      seed + 99,
    );
    for (const ex of remaining) {
      if (picked.length >= count) break;
      picked.push(ex);
      usedIds.add(ex.id);
    }
  }

  return picked;
}

function catalogToExercise(cat: CatalogExercise, dayIndex: number, repsMin = REPS_MIN, repsMax = REPS_MAX): Exercise {
  const reps = repsMin + ((dayIndex * 3 + cat.id.length) % (repsMax - repsMin + 1));
  return {
    id: cat.id,
    name: cat.name,
    sets: SETS,
    reps,
    restSeconds: REST_SECONDS,
    tip: cat.tip,
    muscleGroup: cat.muscleGroup,
  };
}

function estimateMinutes(exercises: Exercise[]): number {
  let totalSeconds = 0;
  for (const ex of exercises) {
    totalSeconds += ex.sets * (AVG_WORK_SECONDS + ex.restSeconds);
  }
  return Math.round(totalSeconds / 60);
}

const HIGH_IMPACT_IDS = new Set(["bw-jump-squat", "bw-burpee", "bw-high-knees"]);

export function generatePlan(profile: Profile, extraSeed = 0): WeeklyPlan {
  const split = getSplit(profile.workoutDays);
  const avoidAreas = profile.avoidAreas ?? [];
  const activityLevel = profile.activityLevel ?? "moderate";
  const isLowActivity = activityLevel === "sedentary" || activityLevel === "light";

  const available = exerciseLibrary.filter((e) => {
    if (e.equipment !== "none" && !(profile.hasDumbbells && e.equipment === "dumbbell")) return false;
    if (avoidAreas.length > 0 && e.avoidTags?.some((t) => avoidAreas.includes(t))) return false;
    if (isLowActivity && HIGH_IMPACT_IDS.has(e.id)) return false;
    return true;
  });

  const seed = profile.workoutDays * 1000 + (profile.hasDumbbells ? 1 : 0) * 100 + Math.floor(profile.currentWeight) + extraSeed * 7919;

  const repsMin = isLowActivity ? 8 : REPS_MIN;
  const repsMax = isLowActivity ? 12 : REPS_MAX;

  const workouts: Workout[] = split.map((day, i) => {
    const picks = pickExercises(day.groups, available, EXERCISES_PER_WORKOUT, seed + i * 7);
    const exercises = picks.map((p) => catalogToExercise(p, i, repsMin, repsMax));
    return {
      id: `w${i}`,
      dayLabel: day.label,
      focus: day.focus,
      exercises,
      estimatedMinutes: estimateMinutes(exercises),
    };
  });

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const weekNumber = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);

  return {
    weekNumber,
    workouts,
    generatedAt: new Date().toISOString(),
  };
}
