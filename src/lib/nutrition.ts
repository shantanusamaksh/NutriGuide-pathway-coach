// Pure nutrition maths for NutriGuide AI. No React, no browser APIs: safe to test and to run in SSR.

export type Gender = "male" | "female" | "other";
export type Activity = "sedentary" | "light" | "moderate" | "active";
export type Diet = "veg" | "nonveg";
export type Goal = "lose" | "maintain" | "gain";
export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";
export type MealId = "breakfast" | "midMorning" | "lunch" | "evening" | "dinner";

export interface Profile {
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  diet: Diet;
  goal: Goal;
}

export const BMI_HEALTHY_MIN = 18.5;
export const BMI_HEALTHY_MAX = 24.9;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function calcBmi(heightCm: number, weightKg: number): number {
  const m = heightCm / 100;
  return round1(weightKg / (m * m));
}

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < BMI_HEALTHY_MIN) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}

export const BMI_LABEL: Record<BmiCategory, string> = {
  underweight: "Underweight",
  normal: "Healthy",
  overweight: "Overweight",
  obese: "Obese",
};

/** The goal that fits a BMI: gain when underweight, maintain when healthy, lose above that. */
export function recommendedGoal(bmi: number): Goal {
  const cat = bmiCategory(bmi);
  if (cat === "underweight") return "gain";
  if (cat === "normal") return "maintain";
  return "lose";
}

/** A goal clashes when it pushes weight further away from the healthy range. */
export function goalClashes(bmi: number, goal: Goal): boolean {
  const cat = bmiCategory(bmi);
  if (cat === "underweight") return goal === "lose";
  if (cat === "overweight" || cat === "obese") return goal === "gain";
  return false;
}

export function healthyWeightRange(heightCm: number): { min: number; max: number } {
  const m2 = (heightCm / 100) ** 2;
  return { min: round1(BMI_HEALTHY_MIN * m2), max: round1(BMI_HEALTHY_MAX * m2) };
}

const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};
const ACTIVITY_WATER_BONUS_ML: Record<Activity, number> = {
  sedentary: 0,
  light: 250,
  moderate: 500,
  active: 750,
};
const GOAL_CALORIE_SHIFT: Record<Goal, number> = { lose: -500, maintain: 0, gain: 400 };
const GOAL_PROTEIN_PER_KG: Record<Goal, number> = { lose: 1.8, maintain: 1.4, gain: 2 };

export interface Targets {
  bmi: number;
  category: BmiCategory;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

export function calcTargets(p: Profile): Targets {
  const bmi = calcBmi(p.heightCm, p.weightKg);
  // Mifflin-St Jeor resting energy, then scaled by activity and shifted by goal.
  const genderOffset = p.gender === "male" ? 5 : p.gender === "female" ? -161 : -78;
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + genderOffset;
  const calories = Math.max(
    1200,
    Math.round((bmr * ACTIVITY_FACTOR[p.activity] + GOAL_CALORIE_SHIFT[p.goal]) / 10) * 10,
  );
  const proteinG = Math.round(p.weightKg * GOAL_PROTEIN_PER_KG[p.goal]);
  const fatG = Math.round((calories * 0.25) / 9);
  const carbsG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
  const waterMl = Math.round((p.weightKg * 35 + ACTIVITY_WATER_BONUS_ML[p.activity]) / 50) * 50;
  return { bmi, category: bmiCategory(bmi), calories, proteinG, carbsG, fatG, waterMl };
}

export interface HealthScore {
  total: number;
  bmi: number;
  activity: number;
  goalFit: number;
}

export const SCORE_MAX = { bmi: 40, activity: 30, goalFit: 30 } as const;

const ACTIVITY_SCORE: Record<Activity, number> = {
  sedentary: 8,
  light: 16,
  moderate: 24,
  active: 30,
};

/** Health score out of 100: BMI 40 + activity 30 + goal fit 30. */
export function calcHealthScore(p: Profile): HealthScore {
  const bmi = calcBmi(p.heightCm, p.weightKg);
  const distance =
    bmi < BMI_HEALTHY_MIN ? BMI_HEALTHY_MIN - bmi : bmi > BMI_HEALTHY_MAX ? bmi - BMI_HEALTHY_MAX : 0;
  const bmiScore = Math.max(0, Math.round(SCORE_MAX.bmi - distance * 5));
  const activity = ACTIVITY_SCORE[p.activity];
  const goalFit =
    p.goal === recommendedGoal(bmi) ? SCORE_MAX.goalFit : goalClashes(bmi, p.goal) ? 0 : 15;
  return { total: bmiScore + activity + goalFit, bmi: bmiScore, activity, goalFit };
}

export interface MealSlot {
  id: MealId;
  label: string;
  time: string;
  share: number;
}

export const MEAL_SLOTS: readonly MealSlot[] = [
  { id: "breakfast", label: "Breakfast", time: "8:00 AM", share: 0.25 },
  { id: "midMorning", label: "Mid-Morning Snack", time: "10:30 AM", share: 0.1 },
  { id: "lunch", label: "Lunch", time: "1:00 PM", share: 0.3 },
  { id: "evening", label: "Evening Snack", time: "4:30 PM", share: 0.1 },
  { id: "dinner", label: "Dinner", time: "8:00 PM", share: 0.25 },
];

const MENUS: Record<Diet, Record<MealId, { dish: string; items: string[] }>> = {
  veg: {
    breakfast: {
      dish: "Paneer-stuffed oats chilla",
      items: ["2 oats & besan chillas with paneer", "Mint chutney", "1 glass milk or soy milk"],
    },
    midMorning: {
      dish: "Fruit & nut bowl",
      items: ["1 apple or banana", "A handful of almonds and walnuts"],
    },
    lunch: {
      dish: "Dal, sabzi & roti thali",
      items: ["2 multigrain rotis", "1 bowl dal tadka", "Seasonal vegetable sabzi", "Curd and salad"],
    },
    evening: {
      dish: "Roasted chana & buttermilk",
      items: ["1 cup roasted chana", "1 glass spiced buttermilk"],
    },
    dinner: {
      dish: "Paneer tikka with veg pulao",
      items: ["Grilled paneer tikka", "1 small bowl vegetable pulao", "Cucumber raita"],
    },
  },
  nonveg: {
    breakfast: {
      dish: "Masala omelette & toast",
      items: ["3-egg masala omelette", "2 slices wholegrain toast", "1 glass milk"],
    },
    midMorning: {
      dish: "Greek yoghurt & fruit",
      items: ["1 cup Greek yoghurt", "Mixed berries or a banana"],
    },
    lunch: {
      dish: "Grilled chicken rice bowl",
      items: ["Grilled chicken breast", "1 bowl brown rice", "Sautéed vegetables", "Green salad"],
    },
    evening: {
      dish: "Boiled eggs & sprouts",
      items: ["2 boiled eggs", "1 small bowl sprout chaat"],
    },
    dinner: {
      dish: "Fish curry with roti",
      items: ["Home-style fish curry", "2 multigrain rotis", "Stir-fried greens"],
    },
  },
};

export interface Meal extends MealSlot {
  dish: string;
  items: string[];
  kcal: number;
  proteinG: number;
}

export function buildMeals(targets: Pick<Targets, "calories" | "proteinG">, diet: Diet): Meal[] {
  return MEAL_SLOTS.map((slot) => ({
    ...slot,
    ...MENUS[diet][slot.id],
    kcal: Math.round(targets.calories * slot.share),
    proteinG: Math.round(targets.proteinG * slot.share),
  }));
}
