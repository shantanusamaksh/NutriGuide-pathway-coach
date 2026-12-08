import { createFileRoute } from "@tanstack/react-router";
import {
  Apple,
  CalendarClock,
  Carrot,
  ChartPie,
  Droplets,
  Flame,
  HeartPulse,
  Salad,
  Scale,
  Sparkles,
  Target,
} from "lucide-react";

import { NextLink, Page } from "@/components/app-shell";

const DESCRIPTION =
  "Answer four quick steps and get your BMI, daily calories, protein, water target and a full-day diet plan made for your goal.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NutriGuide AI — Your personalised nutrition plan" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "NutriGuide AI — Your personalised nutrition plan" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: Scale, title: "BMI Analysis", text: "See where you stand and your healthy weight range." },
  { icon: Flame, title: "Calorie Target", text: "Daily calories tuned to your body, activity and goal." },
  { icon: ChartPie, title: "Macro Breakdown", text: "Protein, carbs and fat split in a clear chart." },
  { icon: CalendarClock, title: "Daily Diet Plan", text: "Five timed meals in Veg or Non-Veg, ready to follow." },
  { icon: Droplets, title: "Hydration Tracker", text: "Tap a glass or bottle and watch your water goal fill." },
  { icon: HeartPulse, title: "Health Score", text: "One score out of 100 with a simple breakdown." },
];

function HeroVisual() {
  const orbit = [
    { icon: Apple, pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" },
    { icon: Carrot, pos: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2" },
    { icon: Salad, pos: "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2" },
    { icon: Droplets, pos: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2" },
  ];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm sm:max-w-md" aria-hidden="true">
      <div className="absolute inset-[18%] rounded-full bg-primary-glow/50 animate-pulse-ring" />
      <div className="absolute inset-[6%] rounded-full border border-dashed border-primary/30 animate-orbit">
        {orbit.map(({ icon: Icon, pos }) => (
          <div key={pos} className={`absolute ${pos}`}>
            <div className="grid size-12 place-content-center rounded-2xl border border-border bg-card text-primary shadow-soft animate-orbit-reverse">
              <Icon className="size-6" />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-[22%] grid place-content-center rounded-full bg-gradient-primary text-center text-primary-foreground shadow-glow animate-float">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Health score</p>
        <p className="font-display text-6xl font-extrabold leading-none">86</p>
        <p className="mt-1 text-sm opacity-90">out of 100</p>
      </div>
      <div className="absolute -left-2 top-[12%] rounded-2xl border border-border bg-card px-4 py-2 shadow-soft animate-float [animation-delay:-1.5s]">
        <p className="text-xs text-muted-foreground">Calories</p>
        <p className="font-display text-lg font-bold text-foreground">2,150 kcal</p>
      </div>
      <div className="absolute -right-2 bottom-[14%] rounded-2xl border border-border bg-card px-4 py-2 shadow-soft animate-float [animation-delay:-3s]">
        <p className="text-xs text-muted-foreground">Protein</p>
        <p className="font-display text-lg font-bold text-foreground">96 g</p>
      </div>
    </div>
  );
}

function Index() {
  return (
    <div className="bg-hero">
      <Page>
        <section className="grid items-center gap-12 py-6 lg:grid-cols-2 lg:py-14">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              <Sparkles className="size-4" aria-hidden="true" /> Smart nutrition, made personal
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] text-foreground sm:text-6xl">
              Eat right for <span className="text-primary">your body</span>, not someone else's.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              NutriGuide AI turns your height, weight, lifestyle and goal into clear daily targets
              and a full-day diet plan — in under a minute.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <NextLink to="/start" label="Get Started" />
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Target className="size-4 text-primary" aria-hidden="true" /> 4 quick steps · no sign-up
              </p>
            </div>
          </div>
          <HeroVisual />
        </section>

        <section aria-labelledby="features" className="pb-8 pt-10">
          <h2 id="features" className="text-2xl font-bold sm:text-3xl">
            Everything you get
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft transition-transform hover:-translate-y-1"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="grid size-11 place-content-center rounded-2xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <NextLink to="/start" label="Get Started" />
          </div>
        </section>
      </Page>
    </div>
  );
}
