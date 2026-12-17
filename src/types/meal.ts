export interface Meal {
  id: string;
  name: string;
  description: string;
  approxCalories: number;
  protein: number;
  tags: string[];
}

export interface DayMeals {
  date: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack?: Meal;
}

export interface MealPlan {
  days: DayMeals[];
}
