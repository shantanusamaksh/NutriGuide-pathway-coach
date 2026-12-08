import { describe, expect, it } from "vitest";

import {
  buildMeals,
  calcBmi,
  calcHealthScore,
  calcTargets,
  goalClashes,
  recommendedGoal,
  type Profile,
} from "@/lib/nutrition";

const base: Profile = {
  name: "Asha",
  age: 30,
  gender: "female",
  heightCm: 165,
  weightKg: 60, // BMI 22.0
  activity: "active",
  diet: "veg",
  goal: "maintain",
};

describe("nutrition rules", () => {
  it("calculates BMI from height and weight", () => {
    expect(calcBmi(165, 60)).toBe(22);
  });

  it("recommends the goal that fits the BMI", () => {
    expect(recommendedGoal(17)).toBe("gain");
    expect(recommendedGoal(22)).toBe("maintain");
    expect(recommendedGoal(28)).toBe("lose");
  });

  it("flags a goal that clashes with the BMI", () => {
    expect(goalClashes(17, "lose")).toBe(true);
    expect(goalClashes(31, "gain")).toBe(true);
    expect(goalClashes(22, "lose")).toBe(false);
    expect(goalClashes(28, "lose")).toBe(false);
  });

  it("scores health out of 100 as BMI 40 + activity 30 + goal fit 30", () => {
    expect(calcHealthScore(base)).toEqual({ total: 100, bmi: 40, activity: 30, goalFit: 30 });
    const clash = calcHealthScore({ ...base, weightKg: 45, goal: "lose", activity: "sedentary" });
    expect(clash.goalFit).toBe(0);
    expect(clash.bmi).toBeLessThan(40);
    expect(clash.total).toBe(clash.bmi + clash.activity + clash.goalFit);
  });

  it("splits the day's calories and protein across five meals", () => {
    const targets = calcTargets(base);
    const meals = buildMeals(targets, "veg");
    expect(meals.map((m) => m.label)).toEqual([
      "Breakfast",
      "Mid-Morning Snack",
      "Lunch",
      "Evening Snack",
      "Dinner",
    ]);
    const kcal = meals.reduce((s, m) => s + m.kcal, 0);
    expect(Math.abs(kcal - targets.calories)).toBeLessThanOrEqual(3);
  });
});
