import { createFileRoute } from "@tanstack/react-router";
import { Beef, Clock, Drumstick, Flame, Salad } from "lucide-react";

import { BackLink, NextLink, NoPlan, Page, PageHeading, StepNav } from "@/components/app-shell";
import { Checkbox } from "@/components/ui/checkbox";
import { usePlan } from "@/hooks/use-plan";
import type { Diet } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/diet-plan")({
  head: () => ({
    meta: [
      { title: "Personalised Diet Plan — NutriGuide AI" },
      { name: "description", content: "Five timed meals for your day, in Veg or Non-Veg, with calories and protein." },
      { property: "og:title", content: "Personalised Diet Plan — NutriGuide AI" },
      { property: "og:description", content: "Five timed meals for your day, in Veg or Non-Veg, with calories and protein." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DietPlanPage,
});

const DIET_OPTIONS: { id: Diet; label: string; icon: typeof Salad }[] = [
  { id: "veg", label: "Veg", icon: Salad },
  { id: "nonveg", label: "Non-Veg", icon: Drumstick },
];

function DietPlanPage() {
  const { profile, targets, meals, eaten, toggleEaten, setDiet } = usePlan();
  if (!profile || !targets) return <NoPlan />;

  return (
    <Page className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading
          eyebrow="Personalised Diet Plan"
          title="Your day on a plate"
          text={`Five meals adding up to about ${targets.calories.toLocaleString("en-US")} kcal and ${targets.proteinG} g protein.`}
        />
        <div
          role="group"
          aria-label="Diet type"
          className="mb-8 inline-flex rounded-full bg-muted p-1"
        >
          {DIET_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={profile.diet === id}
              onClick={() => setDiet(id)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                profile.diet === id
                  ? "bg-primary text-primary-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {eaten.length} of {meals.length} meals eaten today
      </p>

      <ol className="relative space-y-5 before:absolute before:bottom-4 before:left-[1.1rem] before:top-4 before:w-0.5 before:bg-border sm:before:left-[6.6rem]">
        {meals.map((meal, i) => {
          const done = eaten.includes(meal.id);
          const checkboxId = `eaten-${meal.id}`;
          return (
            <li
              key={meal.id}
              data-testid={`meal-${meal.id}`}
              className="relative grid animate-rise grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[5rem_2.25rem_minmax(0,1fr)]"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <p className="hidden pt-5 text-right text-sm font-semibold text-muted-foreground sm:block">
                {meal.time}
              </p>
              <span
                className={cn(
                  "relative z-10 mt-4 grid size-9 place-content-center rounded-full border-2 font-display text-sm font-bold transition-colors",
                  done
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground",
                )}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div
                className={cn(
                  "rounded-3xl border bg-card p-5 shadow-soft transition-colors sm:p-6",
                  done ? "border-primary/40 bg-secondary" : "border-border",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                      {meal.label}
                      <span className="flex items-center gap-1 font-medium text-muted-foreground sm:hidden">
                        <Clock className="size-3.5" aria-hidden="true" /> {meal.time}
                      </span>
                    </p>
                    <h2 className={cn("mt-1 text-xl font-bold", done && "line-through decoration-primary/50")}>
                      {meal.dish}
                    </h2>
                  </div>
                  <div className="flex gap-2 text-sm font-semibold">
                    <span className="flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1 text-warning-foreground">
                      <Flame className="size-4" aria-hidden="true" /> {meal.kcal} kcal
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-accent-foreground">
                      <Beef className="size-4" aria-hidden="true" /> {meal.proteinG} g protein
                    </span>
                  </div>
                </div>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {meal.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                  <Checkbox
                    id={checkboxId}
                    checked={done}
                    onCheckedChange={() => toggleEaten(meal.id)}
                    className="size-5 rounded-md"
                  />
                  <label htmlFor={checkboxId} className="cursor-pointer text-sm font-medium">
                    Mark as eaten
                    <span className="sr-only"> — {meal.label}</span>
                  </label>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <StepNav
        back={<BackLink to="/dashboard" label="Dashboard" />}
        next={<NextLink to="/insights" label="Insights" />}
      />
    </Page>
  );
}
