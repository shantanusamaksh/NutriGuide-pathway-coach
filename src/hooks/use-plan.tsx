import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import {
  buildMeals,
  calcHealthScore,
  calcTargets,
  type Diet,
  type HealthScore,
  type Meal,
  type MealId,
  type Profile,
  type Targets,
} from "@/lib/nutrition";

export const GLASS_ML = 250;
export const BOTTLE_ML = 500;

interface PlanValue {
  profile: Profile | null;
  targets: Targets | null;
  score: HealthScore | null;
  meals: Meal[];
  eaten: MealId[];
  waterMl: number;
  generate: (profile: Profile) => void;
  setDiet: (diet: Diet) => void;
  toggleEaten: (id: MealId) => void;
  addWater: (ml: number) => void;
  reset: () => void;
}

const PlanContext = createContext<PlanValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [eaten, setEaten] = useState<MealId[]>([]);
  const [waterMl, setWaterMl] = useState(0);

  const generate = useCallback((next: Profile) => {
    setProfile(next);
    setEaten([]);
    setWaterMl(0);
  }, []);
  const setDiet = useCallback((diet: Diet) => {
    setProfile((p) => (p ? { ...p, diet } : p));
  }, []);
  const toggleEaten = useCallback((id: MealId) => {
    setEaten((list) => (list.includes(id) ? list.filter((m) => m !== id) : [...list, id]));
  }, []);
  const addWater = useCallback((ml: number) => setWaterMl((w) => w + ml), []);
  const reset = useCallback(() => {
    setProfile(null);
    setEaten([]);
    setWaterMl(0);
  }, []);

  const value = useMemo<PlanValue>(() => {
    const targets = profile ? calcTargets(profile) : null;
    return {
      profile,
      targets,
      score: profile ? calcHealthScore(profile) : null,
      meals: profile && targets ? buildMeals(targets, profile.diet) : [],
      eaten,
      waterMl,
      generate,
      setDiet,
      toggleEaten,
      addWater,
      reset,
    };
  }, [profile, eaten, waterMl, generate, setDiet, toggleEaten, addWater, reset]);

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanValue {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used inside PlanProvider");
  return ctx;
}
