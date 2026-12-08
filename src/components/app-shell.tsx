import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { usePlan } from "@/hooks/use-plan";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-primary" />
        <path
          d="M46 16c-16 0-28 8-28 22 0 3 .8 5.6 2 8 4-12 12-19 20-22-7 5-13 13-15 24 2 .7 4 1 6 1 12 0 17-12 15-33z"
          className="fill-primary-glow"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-foreground">
        NutriGuide <span className="text-primary">AI</span>
      </span>
    </span>
  );
}

const TABS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/diet-plan", label: "Diet Plan" },
  { to: "/insights", label: "Insights" },
] as const;

export function TopBar() {
  const { profile, reset } = usePlan();
  const navigate = useNavigate();
  const unlocked = profile !== null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" aria-label="NutriGuide AI home" className="shrink-0">
          <Logo />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="order-2 ml-auto rounded-full sm:order-3 sm:ml-0"
          onClick={() => {
            reset();
            void navigate({ to: "/" });
          }}
        >
          <RotateCcw /> Start Over
        </Button>
        <nav
          aria-label="Main"
          className="order-3 flex w-full items-center gap-1 rounded-full bg-muted p-1 sm:order-2 sm:ml-auto sm:w-auto"
        >
          {TABS.map((tab) =>
            unlocked ? (
              <Link
                key={tab.to}
                to={tab.to}
                className="flex-1 rounded-full px-4 py-1.5 text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:flex-none"
                activeProps={{
                  className: "bg-card text-foreground shadow-soft",
                }}
              >
                {tab.label}
              </Link>
            ) : (
              <span
                key={tab.to}
                aria-disabled="true"
                title="Generate your plan to unlock"
                className="flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground/60 sm:flex-none"
              >
                <Lock className="size-3.5" aria-hidden="true" />
                {tab.label}
              </span>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className={cn("mx-auto w-full max-w-6xl px-4 py-8 sm:py-12", className)}>{children}</main>
  );
}

export function PageHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div className="mb-8 max-w-2xl animate-rise">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </div>
  );
}

/** Back / Next row shown at the bottom of every screen. */
export function StepNav({ back, next }: { back?: ReactNode; next?: ReactNode }) {
  return (
    <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
      <div>{back}</div>
      <div>{next}</div>
    </div>
  );
}

type NavTarget = "/" | "/start" | "/dashboard" | "/diet-plan" | "/insights";

export function BackLink({ to, label }: { to: NavTarget; label: string }) {
  return (
    <Button asChild variant="outline" size="lg" className="rounded-full px-5">
      <Link to={to}>
        <ArrowLeft /> {label}
      </Link>
    </Button>
  );
}

export function NextLink({ to, label }: { to: NavTarget; label: string }) {
  return (
    <Button asChild size="lg" className="rounded-full px-6 shadow-glow">
      <Link to={to}>
        {label} <ArrowRight />
      </Link>
    </Button>
  );
}

/** Shown on result screens opened before a plan exists. */
export function NoPlan() {
  return (
    <Page className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
        <div className="mx-auto grid size-12 place-content-center rounded-full bg-secondary text-primary">
          <Lock className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">No plan yet</h1>
        <p className="mt-2 text-muted-foreground">
          Tell us a little about yourself and we'll unlock your dashboard, diet plan and insights.
        </p>
        <div className="mt-6 flex justify-center">
          <NextLink to="/start" label="Get Started" />
        </div>
      </div>
    </Page>
  );
}

/** Number that counts up from zero to its value. */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / 1000);
      setShown(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      {shown.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </>
  );
}

export function ProgressBar({
  value,
  max,
  colorClass,
  label,
}: {
  value: number;
  max: number;
  colorClass: string;
  label: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-3 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", colorClass)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
