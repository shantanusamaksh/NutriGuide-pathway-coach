import { createFileRoute } from "@tanstack/react-router";
import { Beef, Droplets, Flame, Scale, Sparkles, TriangleAlert, type LucideIcon } from "lucide-react";

import { BackLink, CountUp, NextLink, NoPlan, Page, PageHeading, StepNav } from "@/components/app-shell";
import { usePlan } from "@/hooks/use-plan";
import {
  BMI_LABEL,
  goalClashes,
  recommendedGoal,
  type BmiCategory,
  type Goal,
  type Targets,
} from "@/lib/nutrition";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Results Dashboard — NutriGuide AI" },
      { name: "description", content: "Your BMI, daily calories, protein, water and macro split." },
      { property: "og:title", content: "Results Dashboard — NutriGuide AI" },
      { property: "og:description", content: "Your BMI, daily calories, protein, water and macro split." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

const GOAL_WORD: Record<Goal, string> = {
  lose: "lose weight",
  maintain: "maintain your weight",
  gain: "gain weight",
};

function recommendation(name: string, t: Targets, category: BmiCategory, goal: Goal) {
  const best = recommendedGoal(t.bmi);
  if (goalClashes(t.bmi, goal)) {
    return {
      clash: true,
      title: "Your goal doesn't match your BMI",
      text: `${name}, your BMI of ${t.bmi.toFixed(1)} is in the ${BMI_LABEL[category].toLowerCase()} range, but you chose to ${GOAL_WORD[goal]}. That could move you further from a healthy weight — we'd suggest aiming to ${GOAL_WORD[best]} instead. Your plan below still follows the goal you picked.`,
    };
  }
  const fit =
    goal === best
      ? `Aiming to ${GOAL_WORD[goal]} is a great fit for you.`
      : `Aiming to ${GOAL_WORD[goal]} is fine, though to ${GOAL_WORD[best]} would suit your BMI best.`;
  return {
    clash: false,
    title: `Your personalised recommendation`,
    text: `${name}, your BMI of ${t.bmi.toFixed(1)} is in the ${BMI_LABEL[category].toLowerCase()} range. ${fit} Eat around ${t.calories.toLocaleString("en-US")} kcal a day with ${t.proteinG} g of protein, and drink about ${(t.waterMl / 1000).toFixed(1)} L of water.`,
  };
}

function StatCard({
  icon: Icon,
  label,
  unit,
  value,
  decimals,
  note,
  tone,
  delay,
}: {
  icon: LucideIcon;
  label: string;
  unit: string;
  value: number;
  decimals?: number;
  note: string;
  tone: string;
  delay: number;
}) {
  return (
    <div
      className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("grid size-10 place-content-center rounded-xl", tone)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 font-display text-4xl font-extrabold tabular-nums text-foreground">
        <CountUp value={value} {...(decimals !== undefined ? { decimals } : {})} />
        <span className="ml-1.5 text-base font-medium text-muted-foreground">{unit}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

function MacroDonut({ t }: { t: Targets }) {
  const macros = [
    { key: "Protein", grams: t.proteinG, kcal: t.proteinG * 4, stroke: "stroke-protein", bg: "bg-protein" },
    { key: "Carbs", grams: t.carbsG, kcal: t.carbsG * 4, stroke: "stroke-carbs", bg: "bg-carbs" },
    { key: "Fat", grams: t.fatG, kcal: t.fatG * 9, stroke: "stroke-fat", bg: "bg-fat" },
  ];
  const total = macros.reduce((s, m) => s + m.kcal, 0) || 1;
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <section
      aria-labelledby="macro-title"
      className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      <h2 id="macro-title" className="text-xl font-bold">
        Macro breakdown
      </h2>
      <div className="mt-6 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="relative mx-auto size-52">
          <svg viewBox="0 0 180 180" className="size-full -rotate-90" role="img" aria-label="Macro donut chart">
            <circle cx="90" cy="90" r={r} fill="none" strokeWidth="22" className="stroke-muted" />
            {macros.map((m) => {
              const len = (m.kcal / total) * c;
              const el = (
                <circle
                  key={m.key}
                  cx="90"
                  cy="90"
                  r={r}
                  fill="none"
                  strokeWidth="22"
                  strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
                  strokeDashoffset={-offset}
                  className={m.stroke}
                />
              );
              offset += len;
              return el;
            })}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <p className="font-display text-3xl font-extrabold tabular-nums">
              <CountUp value={t.calories} />
            </p>
            <p className="text-sm text-muted-foreground">kcal / day</p>
          </div>
        </div>
        <ul className="space-y-5">
          {macros.map((m) => {
            const pct = Math.round((m.kcal / total) * 100);
            return (
              <li key={m.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 font-medium">
                    <span className={cn("size-3 rounded-full", m.bg)} aria-hidden="true" />
                    {m.key}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{m.grams} g</span> · {pct}%
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", m.bg)} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function DashboardPage() {
  const { profile, targets } = usePlan();
  if (!profile || !targets) return <NoPlan />;

  const rec = recommendation(profile.name, targets, targets.category, profile.goal);

  return (
    <Page>
      <PageHeading
        eyebrow="Results Dashboard"
        title={`Here are your numbers, ${profile.name}`}
        text="Daily targets worked out from your body, lifestyle and goal."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Scale}
          label="BMI"
          unit=""
          value={targets.bmi}
          decimals={1}
          note={BMI_LABEL[targets.category]}
          tone="bg-secondary text-primary"
          delay={0}
        />
        <StatCard
          icon={Flame}
          label="Calories"
          unit="kcal"
          value={targets.calories}
          note="per day"
          tone="bg-warning-soft text-warning-foreground"
          delay={80}
        />
        <StatCard
          icon={Beef}
          label="Protein"
          unit="g"
          value={targets.proteinG}
          note="per day"
          tone="bg-secondary text-primary"
          delay={160}
        />
        <StatCard
          icon={Droplets}
          label="Water"
          unit="L"
          value={targets.waterMl / 1000}
          decimals={1}
          note="per day"
          tone="bg-water/15 text-water"
          delay={240}
        />
      </div>

      <section
        data-testid="recommendation"
        data-clash={rec.clash}
        className={cn(
          "mt-6 animate-rise rounded-3xl border-2 p-6 sm:p-8",
          rec.clash ? "border-warning bg-warning-soft" : "border-primary/20 bg-secondary",
        )}
      >
        <div className="flex items-start gap-4">
          <span
            className={cn(
              "grid size-11 shrink-0 place-content-center rounded-2xl",
              rec.clash ? "bg-warning text-primary-foreground" : "bg-primary text-primary-foreground",
            )}
          >
            {rec.clash ? (
              <TriangleAlert className="size-5" aria-hidden="true" />
            ) : (
              <Sparkles className="size-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h2 className={cn("text-xl font-bold", rec.clash && "text-warning-foreground")}>
              {rec.clash ? "Warning: " : ""}
              {rec.title}
            </h2>
            <p className="mt-2 text-foreground/80">{rec.text}</p>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <MacroDonut t={targets} />
      </div>

      <StepNav
        back={<BackLink to="/start" label="Edit details" />}
        next={<NextLink to="/diet-plan" label="Diet Plan" />}
      />
    </Page>
  );
}
