import type { Meal } from "@/types/meal";

export type MealCategory = "breakfast" | "lunch" | "dinner" | "snack";

export interface CatalogMeal extends Meal {
  category: MealCategory;
}

export const mealLibrary: CatalogMeal[] = [
  // ── Breakfasts (10) ───────────────────────────────────────
  { id: "b1", category: "breakfast", name: "Greek Yogurt & Berries", description: "Plain Greek yogurt topped with mixed berries and a drizzle of honey.", approxCalories: 280, protein: 25, tags: ["quick", "high-protein", "no-cook", "vegetarian", "dairy"] },
  { id: "b2", category: "breakfast", name: "Veggie Egg Scramble", description: "Three eggs scrambled with spinach, bell pepper, and onion.", approxCalories: 320, protein: 28, tags: ["high-protein", "vegetarian"] },
  { id: "b3", category: "breakfast", name: "Overnight Oats", description: "Oats soaked in almond milk with chia seeds, banana, and peanut butter.", approxCalories: 350, protein: 15, tags: ["quick", "no-cook", "vegetarian"] },
  { id: "b4", category: "breakfast", name: "Protein Smoothie", description: "Banana, spinach, protein powder, almond milk, and a tablespoon of almond butter.", approxCalories: 330, protein: 30, tags: ["quick", "high-protein", "vegetarian"] },
  { id: "b5", category: "breakfast", name: "Turkey Sausage & Egg Wrap", description: "Whole-wheat tortilla with turkey sausage, scrambled egg, and avocado.", approxCalories: 380, protein: 28, tags: ["high-protein"] },
  { id: "b6", category: "breakfast", name: "Cottage Cheese Bowl", description: "Cottage cheese with sliced peaches, walnuts, and cinnamon.", approxCalories: 260, protein: 26, tags: ["quick", "high-protein", "no-cook", "vegetarian", "dairy"] },
  { id: "b7", category: "breakfast", name: "Avocado Toast with Egg", description: "Whole-grain toast topped with mashed avocado and a fried egg.", approxCalories: 340, protein: 18, tags: ["quick", "vegetarian"] },
  { id: "b8", category: "breakfast", name: "Peanut Butter Banana Toast", description: "Whole-grain toast with peanut butter and sliced banana.", approxCalories: 310, protein: 12, tags: ["quick", "vegetarian", "no-cook"] },
  { id: "b9", category: "breakfast", name: "Ham & Cheese Egg Muffins", description: "Baked egg cups with diced ham, cheese, and spinach — make ahead for the week.", approxCalories: 290, protein: 26, tags: ["high-protein", "meal-prep", "dairy"] },
  { id: "b10", category: "breakfast", name: "Oatmeal with Protein", description: "Cooked oats stirred with a scoop of protein powder and topped with berries.", approxCalories: 340, protein: 28, tags: ["high-protein", "vegetarian"] },

  // ── Lunches (10) ──────────────────────────────────────────
  { id: "l1", category: "lunch", name: "Grilled Chicken Salad", description: "Mixed greens with grilled chicken, cucumber, tomato, and balsamic vinaigrette.", approxCalories: 380, protein: 35, tags: ["high-protein", "no-cook"] },
  { id: "l2", category: "lunch", name: "Turkey & Veggie Wrap", description: "Whole-wheat wrap with turkey breast, spinach, hummus, and shredded carrot.", approxCalories: 360, protein: 28, tags: ["quick", "high-protein"] },
  { id: "l3", category: "lunch", name: "Chicken Stir-Fry Bowl", description: "Chicken breast with broccoli, snap peas, and brown rice in soy-ginger sauce.", approxCalories: 420, protein: 32, tags: ["high-protein"] },
  { id: "l4", category: "lunch", name: "Tuna Salad Lettuce Wraps", description: "Tuna mixed with Greek yogurt, celery, and lemon in butter lettuce cups.", approxCalories: 300, protein: 30, tags: ["high-protein", "no-cook", "quick", "seafood", "dairy"] },
  { id: "l5", category: "lunch", name: "Black Bean Burrito Bowl", description: "Black beans, brown rice, corn, salsa, and a dollop of Greek yogurt.", approxCalories: 400, protein: 18, tags: ["vegetarian", "high-protein", "dairy"] },
  { id: "l6", category: "lunch", name: "Egg Salad on Toast", description: "Hard-boiled eggs mashed with Greek yogurt, mustard, and chives on whole-grain bread.", approxCalories: 350, protein: 25, tags: ["quick", "vegetarian", "high-protein", "dairy"] },
  { id: "l7", category: "lunch", name: "Chicken Quesadilla", description: "Whole-wheat tortilla with shredded chicken, cheese, and peppers.", approxCalories: 410, protein: 30, tags: ["quick", "high-protein", "dairy"] },
  { id: "l8", category: "lunch", name: "Lentil Soup", description: "Hearty red lentil soup with carrots, celery, and cumin — batch-cook friendly.", approxCalories: 320, protein: 18, tags: ["vegetarian", "meal-prep"] },
  { id: "l9", category: "lunch", name: "Shrimp & Avocado Bowl", description: "Sautéed shrimp over mixed greens with avocado, cherry tomatoes, and lime.", approxCalories: 350, protein: 28, tags: ["high-protein", "quick", "seafood"] },
  { id: "l10", category: "lunch", name: "Mediterranean Plate", description: "Hummus, cucumber, cherry tomatoes, feta, olives, and whole-wheat pita.", approxCalories: 380, protein: 15, tags: ["vegetarian", "no-cook", "dairy"] },

  // ── Dinners (10) ──────────────────────────────────────────
  { id: "d1", category: "dinner", name: "Baked Salmon & Veggies", description: "Salmon fillet baked with asparagus and sweet potato wedges.", approxCalories: 450, protein: 35, tags: ["high-protein", "seafood"] },
  { id: "d2", category: "dinner", name: "Turkey Meatballs & Zucchini Noodles", description: "Lean turkey meatballs over spiralized zucchini with marinara sauce.", approxCalories: 380, protein: 32, tags: ["high-protein"] },
  { id: "d3", category: "dinner", name: "Chicken Breast & Roasted Broccoli", description: "Seasoned chicken breast with roasted broccoli and quinoa.", approxCalories: 420, protein: 38, tags: ["high-protein", "meal-prep"] },
  { id: "d4", category: "dinner", name: "Beef & Veggie Stir-Fry", description: "Lean ground beef with bell peppers, snap peas, and brown rice.", approxCalories: 440, protein: 30, tags: ["high-protein"] },
  { id: "d5", category: "dinner", name: "Shrimp Tacos", description: "Sautéed shrimp in corn tortillas with cabbage slaw and lime crema.", approxCalories: 380, protein: 28, tags: ["quick", "high-protein", "seafood"] },
  { id: "d6", category: "dinner", name: "Stuffed Bell Peppers", description: "Bell peppers filled with ground turkey, rice, black beans, and cheese.", approxCalories: 400, protein: 28, tags: ["high-protein", "meal-prep", "dairy"] },
  { id: "d7", category: "dinner", name: "Lemon Herb Chicken Thighs", description: "Baked chicken thighs with lemon, garlic, and roasted green beans.", approxCalories: 390, protein: 32, tags: ["high-protein"] },
  { id: "d8", category: "dinner", name: "Veggie & Chickpea Curry", description: "Chickpeas simmered with spinach, tomatoes, and coconut milk over rice.", approxCalories: 420, protein: 16, tags: ["vegetarian"] },
  { id: "d9", category: "dinner", name: "Pork Tenderloin & Sweet Potato", description: "Roasted pork tenderloin with mashed sweet potato and steamed green beans.", approxCalories: 430, protein: 34, tags: ["high-protein"] },
  { id: "d10", category: "dinner", name: "One-Pan Chicken Fajitas", description: "Sliced chicken with peppers and onions on a sheet pan, served with tortillas.", approxCalories: 400, protein: 30, tags: ["quick", "high-protein"] },

  // ── Snacks (8) ────────────────────────────────────────────
  { id: "s1", category: "snack", name: "Apple & Almond Butter", description: "Sliced apple with two tablespoons of almond butter.", approxCalories: 220, protein: 6, tags: ["quick", "no-cook", "vegetarian"] },
  { id: "s2", category: "snack", name: "Protein Bar", description: "A store-bought protein bar with at least 15g protein.", approxCalories: 200, protein: 15, tags: ["quick", "no-cook", "vegetarian"] },
  { id: "s3", category: "snack", name: "Hard-Boiled Eggs", description: "Two hard-boiled eggs with a pinch of salt and pepper.", approxCalories: 140, protein: 12, tags: ["high-protein", "no-cook", "meal-prep", "vegetarian"] },
  { id: "s4", category: "snack", name: "Trail Mix", description: "A quarter cup of mixed nuts, seeds, and dark chocolate chips.", approxCalories: 210, protein: 7, tags: ["quick", "no-cook", "vegetarian"] },
  { id: "s5", category: "snack", name: "String Cheese & Grapes", description: "Two string cheese sticks with a small bunch of grapes.", approxCalories: 180, protein: 14, tags: ["quick", "no-cook", "vegetarian", "dairy"] },
  { id: "s6", category: "snack", name: "Cottage Cheese & Pineapple", description: "Half cup cottage cheese topped with pineapple chunks.", approxCalories: 160, protein: 14, tags: ["quick", "high-protein", "no-cook", "vegetarian", "dairy"] },
  { id: "s7", category: "snack", name: "Veggie Sticks & Hummus", description: "Carrot and celery sticks with two tablespoons of hummus.", approxCalories: 130, protein: 5, tags: ["quick", "vegetarian", "no-cook"] },
  { id: "s8", category: "snack", name: "Greek Yogurt Cup", description: "Single-serve plain Greek yogurt with a drizzle of honey.", approxCalories: 150, protein: 15, tags: ["quick", "high-protein", "no-cook", "vegetarian", "dairy"] },
];

export function getMealsByCategory(category: MealCategory, dietPreference?: string): CatalogMeal[] {
  return mealLibrary.filter((m) => {
    if (m.category !== category) return false;
    if (!dietPreference || dietPreference === "none") return true;
    if (dietPreference === "vegetarian") return m.tags.includes("vegetarian");
    if (dietPreference === "no-seafood") return !m.tags.includes("seafood");
    if (dietPreference === "no-dairy") return !m.tags.includes("dairy");
    return true;
  });
}
