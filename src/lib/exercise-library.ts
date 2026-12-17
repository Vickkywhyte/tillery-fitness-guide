export type MuscleGroup =
  | "quads"
  | "glutes"
  | "hamstrings"
  | "calves"
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "core"
  | "full-body";

export type Equipment = "none" | "dumbbell";

export interface CatalogExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  difficulty: "beginner" | "intermediate";
  tip: string;
  avoidTags?: string[];
}

export const exerciseLibrary: CatalogExercise[] = [
  // ── Bodyweight (20+) ──────────────────────────────────────
  { id: "bw-squat", name: "Bodyweight Squat", muscleGroup: "quads", equipment: "none", difficulty: "beginner", tip: "Push your knees out over your toes and sit back like you're reaching for a chair.", avoidTags: ["knees"] },
  { id: "bw-lunge", name: "Reverse Lunge", muscleGroup: "quads", equipment: "none", difficulty: "beginner", tip: "Step back far enough that both knees form 90-degree angles at the bottom.", avoidTags: ["knees"] },
  { id: "bw-split-squat", name: "Bulgarian Split Squat", muscleGroup: "quads", equipment: "none", difficulty: "intermediate", tip: "Keep most of your weight on the front foot and your torso upright.", avoidTags: ["knees"] },
  { id: "bw-jump-squat", name: "Jump Squat", muscleGroup: "quads", equipment: "none", difficulty: "intermediate", tip: "Land softly by bending your knees on impact to absorb the shock.", avoidTags: ["knees"] },
  { id: "bw-glute-bridge", name: "Glute Bridge", muscleGroup: "glutes", equipment: "none", difficulty: "beginner", tip: "Squeeze your glutes at the top and avoid pushing through your lower back." },
  { id: "bw-single-leg-bridge", name: "Single-Leg Glute Bridge", muscleGroup: "glutes", equipment: "none", difficulty: "intermediate", tip: "Keep your hips level — don't let the non-working side drop." },
  { id: "bw-donkey-kick", name: "Donkey Kick", muscleGroup: "glutes", equipment: "none", difficulty: "beginner", tip: "Press your heel toward the ceiling while keeping your core braced." },
  { id: "bw-rdl-single", name: "Single-Leg Romanian Deadlift", muscleGroup: "hamstrings", equipment: "none", difficulty: "intermediate", tip: "Hinge at the hips and keep a slight bend in your standing knee.", avoidTags: ["lower-back"] },
  { id: "bw-good-morning", name: "Good Morning", muscleGroup: "hamstrings", equipment: "none", difficulty: "beginner", tip: "Hands behind your head, hinge forward until you feel a hamstring stretch.", avoidTags: ["lower-back"] },
  { id: "bw-calf-raise", name: "Calf Raise", muscleGroup: "calves", equipment: "none", difficulty: "beginner", tip: "Rise all the way onto the balls of your feet and pause at the top for two seconds." },
  { id: "bw-push-up", name: "Push-Up", muscleGroup: "chest", equipment: "none", difficulty: "beginner", tip: "Keep your body in a straight line from head to heels — don't flare your elbows past 45°.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-incline-push-up", name: "Incline Push-Up", muscleGroup: "chest", equipment: "none", difficulty: "beginner", tip: "Use a sturdy counter or chair; the higher the surface, the easier the rep.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-diamond-push-up", name: "Diamond Push-Up", muscleGroup: "arms", equipment: "none", difficulty: "intermediate", tip: "Form a diamond with your thumbs and index fingers under your chest.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-superman", name: "Superman Hold", muscleGroup: "back", equipment: "none", difficulty: "beginner", tip: "Lift your arms and legs simultaneously and hold for 2–3 seconds each rep.", avoidTags: ["lower-back"] },
  { id: "bw-bird-dog", name: "Bird Dog", muscleGroup: "back", equipment: "none", difficulty: "beginner", tip: "Extend opposite arm and leg while keeping your hips square to the floor.", avoidTags: ["wrists"] },
  { id: "bw-plank", name: "Plank", muscleGroup: "core", equipment: "none", difficulty: "beginner", tip: "Brace like someone is about to tap your stomach — don't let your hips sag.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-dead-bug", name: "Dead Bug", muscleGroup: "core", equipment: "none", difficulty: "beginner", tip: "Press your lower back into the floor as you extend opposite arm and leg." },
  { id: "bw-mountain-climber", name: "Mountain Climber", muscleGroup: "core", equipment: "none", difficulty: "beginner", tip: "Drive your knees toward your chest quickly while keeping your hips low.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-bicycle-crunch", name: "Bicycle Crunch", muscleGroup: "core", equipment: "none", difficulty: "beginner", tip: "Rotate your torso to bring your elbow toward the opposite knee — don't just move your arms." },
  { id: "bw-leg-raise", name: "Lying Leg Raise", muscleGroup: "core", equipment: "none", difficulty: "intermediate", tip: "Lower your legs slowly and stop before your lower back lifts off the floor.", avoidTags: ["lower-back"] },
  { id: "bw-side-plank", name: "Side Plank", muscleGroup: "core", equipment: "none", difficulty: "beginner", tip: "Stack your feet or stagger them and keep your hips lifted — don't sink.", avoidTags: ["shoulders", "wrists"] },
  { id: "bw-burpee", name: "Burpee", muscleGroup: "full-body", equipment: "none", difficulty: "intermediate", tip: "Move at your own pace — quality beats speed.", avoidTags: ["knees", "shoulders", "wrists"] },
  { id: "bw-high-knees", name: "High Knees", muscleGroup: "full-body", equipment: "none", difficulty: "beginner", tip: "Pump your arms and drive your knees to hip height.", avoidTags: ["knees"] },

  // ── Dumbbell (10+) ────────────────────────────────────────
  { id: "db-goblet-squat", name: "Goblet Squat", muscleGroup: "quads", equipment: "dumbbell", difficulty: "beginner", tip: "Hold the dumbbell at your chest and use it as a counterbalance to sit deeper.", avoidTags: ["knees"] },
  { id: "db-lunge", name: "Dumbbell Reverse Lunge", muscleGroup: "quads", equipment: "dumbbell", difficulty: "beginner", tip: "Let the dumbbells hang at your sides and step back with control.", avoidTags: ["knees"] },
  { id: "db-rdl", name: "Dumbbell Romanian Deadlift", muscleGroup: "hamstrings", equipment: "dumbbell", difficulty: "beginner", tip: "Slide the dumbbells down your thighs and push your hips back until you feel a stretch.", avoidTags: ["lower-back"] },
  { id: "db-row", name: "Dumbbell Row", muscleGroup: "back", equipment: "dumbbell", difficulty: "beginner", tip: "Pull the dumbbell toward your hip and squeeze your shoulder blade at the top." },
  { id: "db-overhead-press", name: "Overhead Press", muscleGroup: "shoulders", equipment: "dumbbell", difficulty: "beginner", tip: "Press straight overhead and fully lock out your arms at the top.", avoidTags: ["shoulders"] },
  { id: "db-lateral-raise", name: "Lateral Raise", muscleGroup: "shoulders", equipment: "dumbbell", difficulty: "beginner", tip: "Raise the dumbbells to shoulder height with a slight bend in your elbows.", avoidTags: ["shoulders"] },
  { id: "db-chest-press", name: "Floor Chest Press", muscleGroup: "chest", equipment: "dumbbell", difficulty: "beginner", tip: "Lie on the floor, press up, and let your elbows tap the ground each rep.", avoidTags: ["shoulders"] },
  { id: "db-curl", name: "Bicep Curl", muscleGroup: "arms", equipment: "dumbbell", difficulty: "beginner", tip: "Keep your elbows pinned to your sides — only your forearms should move." },
  { id: "db-tricep-ext", name: "Overhead Tricep Extension", muscleGroup: "arms", equipment: "dumbbell", difficulty: "beginner", tip: "Hold one dumbbell with both hands behind your head and extend upward.", avoidTags: ["shoulders"] },
  { id: "db-sumo-squat", name: "Dumbbell Sumo Squat", muscleGroup: "glutes", equipment: "dumbbell", difficulty: "beginner", tip: "Take a wide stance with toes turned out and hold the dumbbell between your legs.", avoidTags: ["knees"] },
  { id: "db-deadlift", name: "Dumbbell Deadlift", muscleGroup: "hamstrings", equipment: "dumbbell", difficulty: "beginner", tip: "Hinge at the hips and keep the dumbbells close to your body throughout.", avoidTags: ["lower-back"] },
  { id: "db-renegade-row", name: "Renegade Row", muscleGroup: "back", equipment: "dumbbell", difficulty: "intermediate", tip: "In a plank position, row one dumbbell at a time while fighting rotation.", avoidTags: ["shoulders", "wrists"] },
];
