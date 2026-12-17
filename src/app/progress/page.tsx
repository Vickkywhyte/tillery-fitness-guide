"use client";

import { useState } from "react";
import { Check, Scale, Dumbbell, Calendar } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { usePlan } from "@/hooks/usePlan";
import { SetupPrompt } from "@/components/setup-prompt";
import { PageSkeleton } from "@/components/page-skeleton";
import { getCurrentWeekDays, today, formatDate, toISODate } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

export default function ProgressPage() {
  const { profile, isLoaded: profileLoaded } = useProfile();
  const {
    state,
    addWeight,
    toggleCompletion,
    getCompletionsForDate,
    getExerciseCompletionsForDate,
    getCompletedExerciseCount,
    isLoaded: progressLoaded,
  } = useProgress();
  const { plan } = usePlan(profile);

  if (!profileLoaded) return <PageSkeleton />;

  if (!profile) {
    return (
      <div className="space-y-6 pb-24">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Progress</h1>
          <p className="text-muted-foreground">Track your fitness journey over time.</p>
        </div>
        <SetupPrompt feature="progress tracking" />
      </div>
    );
  }

  if (!progressLoaded) return <PageSkeleton />;

  const startWeight = profile.currentWeight;
  const latestWeight = state.weights.length > 0 ? state.weights[state.weights.length - 1].weight : startWeight;
  const goalWeight = profile.goalWeight;
  const totalToLose = startWeight - goalWeight;
  const lost = startWeight - latestWeight;
  const progressPct = totalToLose > 0 ? Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100))) : 0;

  const weekDays = getCurrentWeekDays();
  const workoutCount = plan?.workouts.length ?? 0;

  const weekWorkoutsCompleted = weekDays.reduce((acc, day, i) => {
    if (i >= workoutCount) return acc;
    const workout = plan?.workouts[i];
    if (!workout) return acc;
    const completions = getCompletionsForDate(day.date);
    return acc + (completions.some((c) => c.workoutId === workout.id && c.completed) ? 1 : 0);
  }, 0);

  const weekExercisesCompleted = weekDays.reduce((acc, day) => {
    return acc + getExerciseCompletionsForDate(day.date).length;
  }, 0);

  const now = new Date();
  const monthStart = toISODate(new Date(now.getFullYear(), now.getMonth(), 1));
  const todayStr = today();

  const monthWorkoutsCompleted = state.completions.filter(
    (c) => c.date >= monthStart && c.date <= todayStr && c.completed,
  ).length;

  const monthExercisesCompleted = state.exerciseCompletions.filter(
    (c) => c.date >= monthStart && c.date <= todayStr && c.completed,
  ).length;

  const monthWeights = state.weights.filter((w) => w.date >= monthStart && w.date <= todayStr);
  const monthWeightChange =
    monthWeights.length >= 2
      ? monthWeights[monthWeights.length - 1].weight - monthWeights[0].weight
      : null;

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Progress</h1>
        <p className="text-muted-foreground">Track your fitness journey over time.</p>
      </div>

      <WeightForm onSubmit={addWeight} />

      <ProgressBar pct={progressPct} current={latestWeight} goal={goalWeight} />

      {state.weights.length > 0 && (
        <WeightChart entries={state.weights} goalWeight={goalWeight} />
      )}

      <WeekCalendar
        plan={plan}
        getCompletionsForDate={getCompletionsForDate}
        getCompletedExerciseCount={getCompletedExerciseCount}
        onToggle={toggleCompletion}
      />

      {/* This Week summary */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-primary" />
          <h2 className="font-semibold">This Week</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-2xl font-bold">{weekWorkoutsCompleted}<span className="text-base font-normal text-muted-foreground">/{workoutCount}</span></p>
            <p className="text-xs text-muted-foreground">workouts completed</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{weekExercisesCompleted}</p>
            <p className="text-xs text-muted-foreground">exercises checked</p>
          </div>
        </div>
      </div>

      {/* This Month summary */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="font-semibold">This Month</h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-2xl font-bold">{monthWorkoutsCompleted}</p>
            <p className="text-xs text-muted-foreground">workouts</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{monthExercisesCompleted}</p>
            <p className="text-xs text-muted-foreground">exercises</p>
          </div>
          <div>
            {monthWeightChange !== null ? (
              <>
                <p className={cn("text-2xl font-bold", monthWeightChange < 0 ? "text-emerald-600" : monthWeightChange > 0 ? "text-red-500" : "")}>
                  {monthWeightChange > 0 ? "+" : ""}{monthWeightChange.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">lbs this month</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold text-muted-foreground">—</p>
                <p className="text-xs text-muted-foreground">lbs this month</p>
              </>
            )}
          </div>
        </div>
      </div>

      {state.weights.length > 0 && (
        <RecentEntries entries={state.weights} />
      )}
    </div>
  );
}

function WeightForm({ onSubmit }: { onSubmit: (e: { date: string; weight: number; waist?: number; note?: string }) => void }) {
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [note, setNote] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!weight) return;
    onSubmit({
      date: today(),
      weight: parseFloat(weight),
      waist: waist ? parseFloat(waist) : undefined,
      note: note.trim() || undefined,
    });
    setWeight("");
    setWaist("");
    setNote("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Scale className="h-4 w-4 text-primary" />
        <h2 className="font-semibold">Log today&apos;s weight</h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          type="number"
          inputMode="decimal"
          step="0.1"
          min="50"
          required
          placeholder="Weight (lbs)"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          type="number"
          inputMode="decimal"
          step="0.1"
          min="10"
          placeholder="Waist (in) optional"
          value={waist}
          onChange={(e) => setWaist(e.target.value)}
          className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <input
        type="text"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      <button
        type="submit"
        disabled={!weight}
        className="min-h-11 w-full rounded-lg bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        Log Weight
      </button>
    </form>
  );
}

function ProgressBar({ pct, current, goal }: { pct: number; current: number; goal: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium">Goal Progress</span>
        <span className="font-bold text-primary">{pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{current} lbs now</span>
        <span>{goal} lbs goal</span>
      </div>
    </div>
  );
}

function WeightChart({ entries, goalWeight }: { entries: { date: string; weight: number }[]; goalWeight: number }) {
  const data = entries.map((e) => ({
    date: formatDate(e.date),
    weight: e.weight,
  }));

  const weights = entries.map((e) => e.weight);
  const minW = Math.min(...weights, goalWeight) - 5;
  const maxW = Math.max(...weights) + 5;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 font-semibold">Weight Over Time</h2>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis domain={[minW, maxW]} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: 13,
            }}
          />
          <ReferenceLine
            y={goalWeight}
            stroke="hsl(var(--accent))"
            strokeDasharray="6 3"
            label={{ value: "Goal", position: "right", fontSize: 11, fill: "hsl(var(--accent))" }}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={{ r: 4, fill: "hsl(var(--primary))" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function WeekCalendar({
  plan,
  getCompletionsForDate,
  getCompletedExerciseCount,
  onToggle,
}: {
  plan: ReturnType<typeof usePlan>["plan"];
  getCompletionsForDate: (date: string) => { workoutId: string; completed: boolean }[];
  getCompletedExerciseCount: (workoutId: string, date: string) => number;
  onToggle: (workoutId: string, date: string) => void;
}) {
  const weekDays = getCurrentWeekDays();
  const workoutCount = plan?.workouts.length ?? 0;

  function getWorkoutForDayIndex(dayIndex: number) {
    if (!plan || workoutCount === 0) return null;
    if (dayIndex >= workoutCount) return null;
    return plan.workouts[dayIndex];
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 font-semibold">This Week</h2>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day, i) => {
          const workout = getWorkoutForDayIndex(i);
          const completions = getCompletionsForDate(day.date);
          const isComplete = workout
            ? completions.some((c) => c.workoutId === workout.id && c.completed)
            : false;
          const isRest = !workout;

          const exDone = workout ? getCompletedExerciseCount(workout.id, day.date) : 0;
          const exTotal = workout ? workout.exercises.length : 0;
          const hasPartial = !isComplete && exDone > 0;

          return (
            <button
              key={day.date}
              type="button"
              disabled={isRest}
              onClick={() => workout && onToggle(workout.id, day.date)}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center rounded-lg py-1.5 text-xs transition-colors",
                day.isToday && "ring-2 ring-primary",
                isComplete && "bg-primary/15 text-primary",
                isRest && "opacity-40",
                !isComplete && !isRest && "hover:bg-muted",
              )}
            >
              <span className="font-medium">{day.dayName}</span>
              <span className="mt-0.5 text-[10px] text-muted-foreground">
                {formatDate(day.date).split(" ")[1]}
              </span>
              {isComplete && <Check className="mt-0.5 h-3.5 w-3.5 text-primary" />}
              {hasPartial && (
                <span className="mt-0.5 text-[9px] font-medium text-primary">
                  {exDone}/{exTotal}
                </span>
              )}
              {!isComplete && !hasPartial && !isRest && (
                <span className="mt-0.5 h-3.5 w-3.5 rounded-full border border-border" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RecentEntries({ entries }: { entries: { date: string; weight: number; waist?: number; note?: string }[] }) {
  const recent = [...entries].reverse().slice(0, 5);
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 font-semibold">Recent Entries</h2>
      <ul className="divide-y divide-border">
        {recent.map((e) => (
          <li key={e.date} className="flex items-center justify-between py-2 text-sm">
            <span className="text-muted-foreground">{formatDate(e.date)}</span>
            <div className="flex items-center gap-3">
              {e.waist && <span className="text-xs text-muted-foreground">{e.waist}&quot; waist</span>}
              <span className="font-semibold">{e.weight} lbs</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
