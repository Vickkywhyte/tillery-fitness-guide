export type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
export type DietPreference = "none" | "vegetarian" | "no-seafood" | "no-dairy";

export interface Profile {
  name: string;
  currentWeight: number;
  goalWeight: number;
  workoutDays: number;
  hasDumbbells: boolean;
  activityLevel: ActivityLevel;
  avoidAreas: string[];
  dietPreference: DietPreference;
}
