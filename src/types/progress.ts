export interface WeightEntry {
  date: string;
  weight: number;
  waist?: number;
  note?: string;
}

export interface WorkoutCompletion {
  date: string;
  workoutId: string;
  completed: boolean;
}

export interface ExerciseCompletion {
  date: string;
  workoutId: string;
  exerciseId: string;
  completed: boolean;
}

export interface ProgressState {
  weights: WeightEntry[];
  completions: WorkoutCompletion[];
  exerciseCompletions: ExerciseCompletion[];
}
