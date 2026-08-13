"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { motionSafeTransition } from "@/lib/motion";
import { DAILY_TIME_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/constants";
import type { DailyGoalMinutes, ExperienceLevel } from "@/lib/types";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Free edition: time → experience → name (defaults for interests/goals). */
export function OnboardingFlow() {
  const router = useRouter();
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const saveOnboardingDraft = useGameStore((s) => s.saveOnboardingDraft);
  const draft = useGameStore((s) => s.profile.onboardingDraft);

  const [step, setStep] = useState(() => {
    const s = draft?.step ?? 0;
    // Old drafts may still point at removed interest/goal steps.
    return Math.min(Math.max(0, s), 2);
  });
  const [minutes, setMinutes] = useState<DailyGoalMinutes>(
    draft?.dailyMinutes ?? 5,
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    draft?.experience ?? "beginner",
  );
  const [name, setName] = useState(draft?.name ?? "");

  useEffect(() => {
    saveOnboardingDraft({
      step,
      dailyMinutes: minutes,
      experience,
      goals: ["company-analysis"],
      interests: ["beginner-mix"],
      name,
    });
  }, [step, minutes, experience, name, saveOnboardingDraft]);

  function finish() {
    completeOnboarding(
      {
        dailyMinutes: minutes,
        experience,
        goals: ["company-analysis"],
        interests: ["beginner-mix"],
      },
      name || "Investor",
    );
    router.replace("/");
  }

  const totalSteps = 3;
  const nekoMood = step === 0 ? "wave" : step === 2 ? "happy" : "idle";

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-extrabold tracking-tight text-[var(--ink)]">
            Market<span className="text-[var(--blue)]">Mind</span>
          </div>
          <Neko skin="classic" mood={nekoMood} size={64} side="right" />
        </div>
        <div className="mt-4 flex gap-1.5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors",
                i <= step ? "bg-[var(--blue)]" : "bg-[var(--gray)]",
              )}
            />
          ))}
        </div>
      </div>

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {step === 0 && (
            <StepPanel key="time">
              <h1 className="text-3xl font-extrabold leading-tight text-[var(--ink)]">
                Daily time?
              </h1>
              <div className="mt-8 space-y-2">
                {DAILY_TIME_OPTIONS.map((opt) => (
                  <Choice
                    key={opt.value}
                    selected={minutes === opt.value}
                    onClick={() => setMinutes(opt.value)}
                    label={opt.label}
                    hint={`~${opt.challenges} charts`}
                  />
                ))}
              </div>
            </StepPanel>
          )}

          {step === 1 && (
            <StepPanel key="exp">
              <h1 className="text-3xl font-extrabold leading-tight text-[var(--ink)]">
                Experience?
              </h1>
              <div className="mt-8 space-y-2">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <Choice
                    key={opt.value}
                    selected={experience === opt.value}
                    onClick={() => setExperience(opt.value)}
                    label={opt.label}
                  />
                ))}
              </div>
            </StepPanel>
          )}

          {step === 2 && (
            <StepPanel key="name">
              <h1 className="text-3xl font-extrabold leading-tight text-[var(--ink)]">
                Your name?
              </h1>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex"
                className="mt-8 w-full rounded-full border border-[var(--border-strong)] bg-white px-5 py-3.5 text-base font-semibold outline-none placeholder:text-[var(--ink-muted)] focus:border-[var(--blue)] focus:ring-4 focus:ring-[var(--blue)]/15"
              />
              <p className="mt-6 text-center text-[10px] font-semibold text-[var(--ink-muted)]">
                Learning game · not financial advice.
              </p>
            </StepPanel>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 space-y-3">
        <div className="flex gap-3">
          {step > 0 && (
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setStep((s) => s - 1)}
            >
              Back
            </Button>
          )}
          <Button
            size="lg"
            className="flex-1"
            onClick={() => {
              if (step < totalSteps - 1) setStep((s) => s + 1);
              else finish();
            }}
          >
            {step === totalSteps - 1 ? "Play" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function StepPanel({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? undefined : { opacity: 0, x: -24 }}
      transition={motionSafeTransition(reduced, { duration: 0.22 })}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}

function Choice({
  selected,
  onClick,
  label,
  hint,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-3xl border px-4 py-3.5 text-left transition",
        selected
          ? "border-[var(--blue)] bg-[var(--blue-soft)] shadow-[var(--shadow)]"
          : "border-[var(--border)] bg-white hover:border-[var(--border-strong)]",
      )}
    >
      <div>
        <div className="font-bold">{label}</div>
        {hint && (
          <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{hint}</div>
        )}
      </div>
      <div
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border-2",
          selected
            ? "border-[var(--blue)] bg-[var(--blue)]"
            : "border-[var(--border-strong)]",
        )}
      >
        {selected && <div className="h-2 w-2 rounded-full bg-white" />}
      </div>
    </button>
  );
}
