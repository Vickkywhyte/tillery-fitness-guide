export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  restSeconds: number;
  tip: string;
  muscleGroup: string;
}

export interface Workout {
  id: string;
  dayLabel: string;
  focus: string;
  exercises: Exercise[];
  estimatedMinutes: number;
}

export interface WeeklyPlan {
  weekNumber: number;
  workouts: Workout[];
  generatedAt: string;
}
