import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Check,
  Drumstick,
  Dumbbell,
  Equal,
  Footprints,
  Mars,
  NonBinary,
  Salad,
  Sofa,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Venus,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { BackLink, Page, StepNav } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { usePlan } from "@/hooks/use-plan";
import {
  BMI_LABEL,
  bmiCategory,
  calcBmi,
  recommendedGoal,
  type Activity,
  type Diet,
  type Gender,
  type Goal,
} from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Four quick steps — personal, body, lifestyle, diet and goal — to build your personalised nutrition plan.";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: [
      { title: "Build your plan — NutriGuide AI" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Build your plan — NutriGuide AI" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StartPage,
});

const STEPS = ["Personal", "Body", "Lifestyle", "Diet & Goal"] as const;

const GENDERS: { id: Gender; label: string; icon: LucideIcon }[] = [
  { id: "male", label: "Male", icon: Mars },
  { id: "female", label: "Female", icon: Venus },
  { id: "other", label: "Other", icon: NonBinary },
];
const ACTIVITIES: { id: Activity; label: string; text: string; icon: LucideIcon }[] = [
  { id: "sedentary", label: "Sedentary", text: "Desk job, little or no exercise", icon: Sofa },
  { id: "light", label: "Lightly Active", text: "Light exercise 1–3 days a week", icon: Footprints },
  { id: "moderate", label: "Moderately Active", text: "Exercise 3–5 days a week", icon: Bike },
  { id: "active", label: "Very Active", text: "Hard training 6–7 days a week", icon: Dumbbell },
];
const DIETS: { id: Diet; label: string; text: string; icon: LucideIcon }[] = [
  { id: "veg", label: "Veg", text: "Plant-based with dairy", icon: Salad },
  { id: "nonveg", label: "Non-Veg", text: "Includes eggs, chicken and fish", icon: Drumstick },
];
const GOALS: { id: Goal; label: string; text: string; icon: LucideIcon }[] = [
  { id: "lose", label: "Lose", text: "Shed weight steadily", icon: TrendingDown },
  { id: "maintain", label: "Maintain", text: "Stay where you are", icon: Equal },
  { id: "gain", label: "Gain", text: "Build weight and muscle", icon: TrendingUp },
];

function ChoiceCard({
  selected,
  onSelect,
  icon: Icon,
  label,
  text,
  badge,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: LucideIcon;
  label: string;
  text?: string;
  badge?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "relative flex w-full cursor-pointer flex-col items-start gap-2 rounded-2xl border-2 bg-card p-4 text-left transition-all focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
        selected
          ? "border-primary bg-secondary shadow-soft"
          : "border-border hover:border-primary/40 hover:-translate-y-0.5",
      )}
    >
      {badge}
      <span
        className={cn(
          "grid size-10 place-content-center rounded-xl",
          selected ? "bg-primary text-primary-foreground" : "bg-muted text-primary",
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="font-semibold text-foreground">{label}</span>
      {text ? <span className="text-sm text-muted-foreground">{text}</span> : null}
      {selected ? (
        <Check className="absolute bottom-3 right-3 size-4 text-primary" aria-hidden="true" />
      ) : null}
    </button>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-2 text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

function Analysing({ name }: { name: string }) {
  return (
    <Page className="flex min-h-[70vh] items-center justify-center">
      <div role="status" className="w-full max-w-md text-center">
        <div className="relative mx-auto size-28">
          <div className="absolute inset-0 rounded-full bg-primary-glow/60 animate-pulse-ring" />
          <div className="absolute inset-0 grid place-content-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="size-10 animate-float" aria-hidden="true" />
          </div>
        </div>
        <h1 className="mt-8 text-3xl font-bold">Analysing…</h1>
        <p className="mt-2 text-muted-foreground">
          Crunching the numbers for {name}: BMI, calories, macros and meals.
        </p>
        <div className="mx-auto mt-6 h-2 w-56 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-2/5 rounded-full bg-primary animate-scan" />
        </div>
      </div>
    </Page>
  );
}

type Errors = Partial<Record<"name" | "age" | "gender" | "activity" | "diet" | "goal", string>>;

function StartPage() {
  const { profile, generate } = usePlan();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name ?? "");
  const [age, setAge] = useState(profile ? String(profile.age) : "");
  const [gender, setGender] = useState<Gender | null>(profile?.gender ?? null);
  const [heightCm, setHeightCm] = useState(profile?.heightCm ?? 170);
  const [weightKg, setWeightKg] = useState(profile?.weightKg ?? 68);
  const [activity, setActivity] = useState<Activity | null>(profile?.activity ?? null);
  const [diet, setDiet] = useState<Diet | null>(profile?.diet ?? null);
  const [goal, setGoal] = useState<Goal | null>(profile?.goal ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const [analysing, setAnalysing] = useState(false);

  const bmi = calcBmi(heightCm, weightKg);
  const category = bmiCategory(bmi);
  const suggested = recommendedGoal(bmi);
  const ageNumber = Number(age);

  useEffect(() => {
    if (!analysing) return;
    const timer = window.setTimeout(() => {
      if (!gender || !activity || !diet || !goal) return;
      generate({
        name: name.trim(),
        age: ageNumber,
        gender,
        heightCm,
        weightKg,
        activity,
        diet,
        goal,
      });
      void navigate({ to: "/dashboard" });
    }, 2200);
    return () => window.clearTimeout(timer);
    // Runs once when the analysing screen appears; the answers cannot change while it shows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysing]);

  function validate(): Errors {
    const found: Errors = {};
    if (step === 0) {
      if (name.trim().length < 2) found.name = "Please enter your name (at least 2 letters).";
      if (!/^\d+$/.test(age.trim()) || ageNumber < 13 || ageNumber > 100)
        found.age = "Please enter an age between 13 and 100.";
      if (!gender) found.gender = "Please pick one to continue.";
    }
    if (step === 2 && !activity) found.activity = "Please pick your activity level.";
    if (step === 3) {
      if (!diet) found.diet = "Please choose Veg or Non-Veg.";
      if (!goal) found.goal = "Please choose a goal.";
    }
    return found;
  }

  function next() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else setAnalysing(true);
  }

  if (analysing) return <Analysing name={name.trim()} />;

  return (
    <Page className="max-w-3xl">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Step {step + 1} of {STEPS.length}
        </p>
        <div
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          className="mt-3 grid grid-cols-4 gap-2"
        >
          {STEPS.map((label, i) => (
            <div key={label}>
              <div
                className={cn(
                  "h-2 rounded-full transition-colors duration-500",
                  i <= step ? "bg-primary" : "bg-muted",
                )}
              />
              <p
                className={cn(
                  "mt-2 truncate text-xs font-medium sm:text-sm",
                  i === step ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
      >
        <div key={step} className="animate-rise">
          {step === 0 ? (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">Tell us about you</h1>
              <p className="mt-1 text-muted-foreground">We use this to personalise your plan.</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya"
                    autoComplete="given-name"
                    maxLength={40}
                    aria-invalid={errors.name ? true : undefined}
                    className="mt-2 h-11 rounded-xl"
                  />
                  <FieldError message={errors.name} />
                </div>
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    inputMode="numeric"
                    placeholder="e.g. 28"
                    maxLength={3}
                    aria-invalid={errors.age ? true : undefined}
                    className="mt-2 h-11 rounded-xl"
                  />
                  <FieldError message={errors.age} />
                </div>
              </div>
              <p id="gender-label" className="mt-6 text-sm font-medium">
                Gender
              </p>
              <div role="radiogroup" aria-labelledby="gender-label" className="mt-2 grid grid-cols-3 gap-3">
                {GENDERS.map((g) => (
                  <ChoiceCard
                    key={g.id}
                    icon={g.icon}
                    label={g.label}
                    selected={gender === g.id}
                    onSelect={() => setGender(g.id)}
                  />
                ))}
              </div>
              <FieldError message={errors.gender} />
            </>
          ) : null}

          {step === 1 ? (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">Your body</h1>
              <p className="mt-1 text-muted-foreground">Slide to set your height and weight.</p>
              <div className="mt-8 space-y-8">
                <div>
                  <div className="flex items-baseline justify-between">
                    <span id="height-label" className="text-sm font-medium">
                      Height
                    </span>
                    <span className="font-display text-2xl font-bold">
                      {heightCm} <span className="text-base font-medium text-muted-foreground">cm</span>
                    </span>
                  </div>
                  <Slider
                    aria-labelledby="height-label"
                    className="mt-4 [&_[role=slider]]:size-6 [&_[role=slider]]:border-2 [&_[role=slider]]:border-primary"
                    min={120}
                    max={220}
                    step={1}
                    value={[heightCm]}
                    onValueChange={(v) => setHeightCm(v[0] ?? heightCm)}
                  />
                </div>
                <div>
                  <div className="flex items-baseline justify-between">
                    <span id="weight-label" className="text-sm font-medium">
                      Weight
                    </span>
                    <span className="font-display text-2xl font-bold">
                      {weightKg} <span className="text-base font-medium text-muted-foreground">kg</span>
                    </span>
                  </div>
                  <Slider
                    aria-labelledby="weight-label"
                    className="mt-4 [&_[role=slider]]:size-6 [&_[role=slider]]:border-2 [&_[role=slider]]:border-primary"
                    min={30}
                    max={180}
                    step={1}
                    value={[weightKg]}
                    onValueChange={(v) => setWeightKg(v[0] ?? weightKg)}
                  />
                </div>
              </div>
              <div
                aria-live="polite"
                className={cn(
                  "mt-8 flex items-center justify-between gap-4 rounded-2xl p-5",
                  category === "normal" ? "bg-secondary" : "bg-warning-soft",
                )}
              >
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Live BMI preview</p>
                  <p
                    className={cn(
                      "mt-1 font-semibold",
                      category === "normal" ? "text-primary" : "text-warning-foreground",
                    )}
                  >
                    {BMI_LABEL[category]}
                  </p>
                </div>
                <p data-testid="bmi-preview" className="font-display text-5xl font-extrabold">
                  {bmi.toFixed(1)}
                </p>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">Your lifestyle</h1>
              <p id="activity-label" className="mt-1 text-muted-foreground">
                How active are you in a typical week?
              </p>
              <div role="radiogroup" aria-labelledby="activity-label" className="mt-6 grid gap-3 sm:grid-cols-2">
                {ACTIVITIES.map((a) => (
                  <ChoiceCard
                    key={a.id}
                    icon={a.icon}
                    label={a.label}
                    text={a.text}
                    selected={activity === a.id}
                    onSelect={() => setActivity(a.id)}
                  />
                ))}
              </div>
              <FieldError message={errors.activity} />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">Diet & goal</h1>
              <p id="diet-label" className="mt-1 text-muted-foreground">
                What do you eat?
              </p>
              <div role="radiogroup" aria-labelledby="diet-label" className="mt-4 grid grid-cols-2 gap-3">
                {DIETS.map((d) => (
                  <ChoiceCard
                    key={d.id}
                    icon={d.icon}
                    label={d.label}
                    text={d.text}
                    selected={diet === d.id}
                    onSelect={() => setDiet(d.id)}
                  />
                ))}
              </div>
              <FieldError message={errors.diet} />

              <p id="goal-label" className="mt-8 text-muted-foreground">
                What's your goal? With a BMI of {bmi.toFixed(1)}, we suggest the tagged one.
              </p>
              <div role="radiogroup" aria-labelledby="goal-label" className="mt-4 grid gap-3 sm:grid-cols-3">
                {GOALS.map((g) => (
                  <ChoiceCard
                    key={g.id}
                    icon={g.icon}
                    label={g.label}
                    text={g.text}
                    selected={goal === g.id}
                    onSelect={() => setGoal(g.id)}
                    badge={
                      g.id === suggested ? (
                        <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                          Recommended
                        </span>
                      ) : undefined
                    }
                  />
                ))}
              </div>
              <FieldError message={errors.goal} />
            </>
          ) : null}
        </div>

        <StepNav
          back={
            step === 0 ? (
              <BackLink to="/" label="Back" />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-full px-5"
                onClick={() => {
                  setErrors({});
                  setStep(step - 1);
                }}
              >
                <ArrowLeft /> Back
              </Button>
            )
          }
          next={
            <Button type="submit" size="lg" className="rounded-full px-6 shadow-glow">
              {step === STEPS.length - 1 ? "Generate my plan" : "Next"} <ArrowRight />
            </Button>
          }
        />
      </form>
    </Page>
  );
}
