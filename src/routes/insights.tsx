import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GlassWater, Milk, RotateCcw } from "lucide-react";

import { BackLink, CountUp, NoPlan, Page, PageHeading, ProgressBar, StepNav } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { BOTTLE_ML, GLASS_ML, usePlan } from "@/hooks/use-plan";
import {
  BMI_HEALTHY_MAX,
  BMI_HEALTHY_MIN,
  BMI_LABEL,
  healthyWeightRange,
  SCORE_MAX,
  type HealthScore,
} from "@/lib/nutrition";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Health Insights — NutriGuide AI" },
      { name: "description", content: "Your health score, BMI meter and today's nutrition progress." },
      { property: "og:title", content: "Health Insights — NutriGuide AI" },
      { property: "og:description", content: "Your health score, BMI meter and today's nutrition progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InsightsPage,
});

function scoreWord(total: number) {
  if (total >= 85) return "Excellent";
  if (total >= 65) return "Good";
  if (total >= 45) return "Fair";
  return "Needs attention";
}

function ScoreGauge({ score }: { score: HealthScore }) {
  const r = 80;
  const arc = Math.PI * r;
  const filled = (score.total / 100) * arc;
  const parts = [
    { label: "BMI", value: score.bmi, max: SCORE_MAX.bmi },
    { label: "Activity", value: score.activity, max: SCORE_MAX.activity },
    { label: "Goal fit", value: score.goalFit, max: SCORE_MAX.goalFit },
  ];
  return (
    <section
      aria-labelledby="score-title"
      className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      <h2 id="score-title" className="text-xl font-bold">
        Health Score
      </h2>
      <div className="relative mx-auto mt-4 w-full max-w-xs">
        <svg viewBox="0 0 200 112" className="w-full" role="img" aria-label={`Health score ${score.total} out of 100`}>
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            strokeWidth="18"
            strokeLinecap="round"
            className="stroke-muted"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${arc}`}
            className={cn(
              "transition-[stroke-dasharray] duration-1000",
              score.total >= 65 ? "stroke-primary" : "stroke-warning",
            )}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="font-display text-5xl font-extrabold leading-none tabular-nums" data-testid="health-score">
            <CountUp value={score.total} />
          </p>
          <p className="text-sm text-muted-foreground">out of 100</p>
        </div>
      </div>
      <p className="mt-3 text-center font-semibold text-primary">{scoreWord(score.total)}</p>

      <ul className="mt-6 space-y-4">
        {parts.map((p) => (
          <li key={p.label}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium">{p.label}</span>
              <span className="text-muted-foreground">
                <span className="font-semibold text-foreground">{p.value}</span> / {p.max}
              </span>
            </div>
            <ProgressBar value={p.value} max={p.max} colorClass="bg-primary" label={`${p.label} score`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const BMI_SCALE_MIN = 15;
const BMI_SCALE_MAX = 40;
const BMI_ZONES = [
  { label: "Under", from: 15, to: BMI_HEALTHY_MIN, cls: "bg-water" },
  { label: "Healthy", from: BMI_HEALTHY_MIN, to: 25, cls: "bg-primary" },
  { label: "Over", from: 25, to: 30, cls: "bg-carbs" },
  { label: "Obese", from: 30, to: 40, cls: "bg-fat" },
];

function BmiMeter({ bmi, heightCm, label }: { bmi: number; heightCm: number; label: string }) {
  const range = healthyWeightRange(heightCm);
  const pos =
    ((Math.min(BMI_SCALE_MAX, Math.max(BMI_SCALE_MIN, bmi)) - BMI_SCALE_MIN) /
      (BMI_SCALE_MAX - BMI_SCALE_MIN)) *
    100;
  return (
    <section
      aria-labelledby="bmi-title"
      className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="bmi-title" className="text-xl font-bold">
          BMI meter
        </h2>
        <p className="text-sm text-muted-foreground">
          <span className="font-display text-2xl font-bold text-foreground">{bmi.toFixed(1)}</span> · {label}
        </p>
      </div>

      <div className="relative mt-14">
        <div
          className="absolute bottom-full mb-1 -translate-x-1/2 text-center transition-[left] duration-700"
          style={{ left: `${pos}%` }}
        >
          <span className="rounded-full bg-foreground px-3 py-1 text-xs font-bold text-background">You</span>
          <span className="mx-auto mt-0.5 block size-0 border-x-[6px] border-t-8 border-x-transparent border-t-foreground" />
        </div>
        <div className="flex h-4 overflow-hidden rounded-full">
          {BMI_ZONES.map((z) => (
            <div
              key={z.label}
              className={z.cls}
              style={{ width: `${((z.to - z.from) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex text-xs text-muted-foreground">
          {BMI_ZONES.map((z) => (
            <div
              key={z.label}
              className="truncate"
              style={{ width: `${((z.to - z.from) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100}%` }}
            >
              {z.label}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-secondary p-4">
        <p className="text-sm text-muted-foreground">Healthy weight range for your height</p>
        <p className="mt-1 font-display text-2xl font-bold" data-testid="healthy-range">
          {range.min.toFixed(1)} – {range.max.toFixed(1)} kg
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Based on a BMI of {BMI_HEALTHY_MIN}–{BMI_HEALTHY_MAX}
        </p>
      </div>
    </section>
  );
}

function InsightsPage() {
  const { profile, targets, score, meals, eaten, waterMl, addWater, reset } = usePlan();
  const navigate = useNavigate();
  if (!profile || !targets || !score) return <NoPlan />;

  const eatenMeals = meals.filter((m) => eaten.includes(m.id));
  const kcalEaten = eatenMeals.reduce((s, m) => s + m.kcal, 0);
  const proteinEaten = eatenMeals.reduce((s, m) => s + m.proteinG, 0);

  const rows = [
    {
      label: "Calories",
      now: `${kcalEaten.toLocaleString("en-US")} / ${targets.calories.toLocaleString("en-US")} kcal`,
      value: kcalEaten,
      max: targets.calories,
      cls: "bg-fat",
    },
    {
      label: "Protein",
      now: `${proteinEaten} / ${targets.proteinG} g`,
      value: proteinEaten,
      max: targets.proteinG,
      cls: "bg-protein",
    },
    {
      label: "Water",
      now: `${(waterMl / 1000).toFixed(2)} / ${(targets.waterMl / 1000).toFixed(2)} L`,
      value: waterMl,
      max: targets.waterMl,
      cls: "bg-water",
    },
  ];

  return (
    <Page>
      <PageHeading
        eyebrow="Health Insights"
        title="How you're doing"
        text="Your overall score, where your BMI sits, and today's progress."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ScoreGauge score={score} />
        <BmiMeter bmi={targets.bmi} heightCm={profile.heightCm} label={BMI_LABEL[targets.category]} />
      </div>

      <section
        aria-labelledby="progress-title"
        className="mt-6 animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
      >
        <h2 id="progress-title" className="text-xl font-bold">
          Today's nutrition progress
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tick meals in your Diet Plan and log water here to fill the bars.
        </p>
        <ul className="mt-6 space-y-6">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="font-medium">{row.label}</span>
                <span className="text-sm tabular-nums text-muted-foreground" data-testid={`progress-${row.label.toLowerCase()}`}>
                  {row.now}
                </span>
              </div>
              <ProgressBar value={row.value} max={row.max} colorClass={row.cls} label={`${row.label} progress`} />
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="outline" className="rounded-full" onClick={() => addWater(GLASS_ML)}>
            <GlassWater /> + glass ({GLASS_ML} ml)
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => addWater(BOTTLE_ML)}>
            <Milk /> + bottle ({BOTTLE_ML} ml)
          </Button>
        </div>
      </section>

      <StepNav
        back={<BackLink to="/diet-plan" label="Diet Plan" />}
        next={
          <Button
            size="lg"
            className="rounded-full px-6 shadow-glow"
            onClick={() => {
              reset();
              void navigate({ to: "/" });
            }}
          >
            <RotateCcw /> Start Over
          </Button>
        }
      />
    </Page>
  );
}
