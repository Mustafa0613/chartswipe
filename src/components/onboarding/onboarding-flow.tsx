"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { motionSafeTransition } from "@/lib/motion";
import {
  DAILY_TIME_OPTIONS,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  INTEREST_CATEGORIES,
} from "@/lib/constants";
import type {
  DailyGoalMinutes,
  ExperienceLevel,
  InterestCategory,
  LearningGoal,
} from "@/lib/types";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function interestBubble(count: number): string {
  if (count <= 0) return "Pick a few!";
  if (count === 1) return "Nice!";
  if (count < 5) return "Good mix!";
  return "All set!";
}

export function OnboardingFlow() {
  const router = useRouter();
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const saveOnboardingDraft = useGameStore((s) => s.saveOnboardingDraft);
  const draft = useGameStore((s) => s.profile.onboardingDraft);

  const [step, setStep] = useState(draft?.step ?? 0);
  const [minutes, setMinutes] = useState<DailyGoalMinutes>(
    draft?.dailyMinutes ?? 5,
  );
  const [interests, setInterests] = useState<InterestCategory[]>(
    draft?.interests ?? [],
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    draft?.experience ?? "beginner",
  );
  const [goals, setGoals] = useState<LearningGoal[]>(
    draft?.goals ?? ["company-analysis"],
  );
  const [name, setName] = useState(draft?.name ?? "");

  useEffect(() => {
    saveOnboardingDraft({
      step,
      dailyMinutes: minutes,
      experience,
      goals,
      interests,
      name,
    });
  }, [step, minutes, experience, goals, interests, name, saveOnboardingDraft]);

  function toggleGoal(g: LearningGoal) {
    setGoals((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    );
  }

  function toggleInterest(id: InterestCategory) {
    setInterests((prev) => {
      if (id === "beginner-mix") {
        return prev.includes("beginner-mix") ? [] : ["beginner-mix"];
      }
      const withoutMix = prev.filter((x) => x !== "beginner-mix");
      return withoutMix.includes(id)
        ? withoutMix.filter((x) => x !== id)
        : [...withoutMix, id];
    });
  }

  function finish() {
    completeOnboarding(
      {
        dailyMinutes: minutes,
        experience,
        goals: goals.length ? goals : ["stock-basics"],
        interests: interests.length ? interests : ["beginner-mix"],
      },
      name || "Investor",
    );
    router.replace("/");
  }

  const totalSteps = 5;
  const nekoMood =
    step === 1
      ? interests.length >= 5
        ? "celebrate"
        : interests.length > 0
          ? "happy"
          : "wave"
      : step === 0
        ? "wave"
        : "idle";

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-extrabold tracking-tight text-[var(--ink)]">
            Market<span className="text-[var(--blue)]">Mind</span>
          </div>
          {step !== 1 && (
            <Neko skin="classic" mood={nekoMood} size={64} />
          )}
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
            <StepPanel key="interests">
              <InterestsStep
                interests={interests}
                onToggle={toggleInterest}
                bubble={interestBubble(interests.length)}
                mood={nekoMood}
              />
            </StepPanel>
          )}

          {step === 2 && (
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

          {step === 3 && (
            <StepPanel key="goals">
              <h1 className="text-3xl font-extrabold leading-tight text-[var(--ink)]">
                Goals?
              </h1>
              <div className="mt-8 space-y-2">
                {GOAL_OPTIONS.map((opt) => (
                  <Choice
                    key={opt.value}
                    selected={goals.includes(opt.value)}
                    onClick={() => toggleGoal(opt.value)}
                    label={opt.label}
                  />
                ))}
              </div>
            </StepPanel>
          )}

          {step === 4 && (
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

function InterestsStep({
  interests,
  onToggle,
  bubble,
  mood,
}: {
  interests: InterestCategory[];
  onToggle: (id: InterestCategory) => void;
  bubble: string;
  mood: "wave" | "happy" | "celebrate" | "idle";
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative mb-4">
        <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1">
          <Neko
            skin="classic"
            mood={mood}
            size={100}
            showBubble
            bubbleText={bubble}
          />
        </div>
        <div className="mt-24 rounded-[28px] border border-[var(--border)] bg-white px-5 pb-5 pt-14 shadow-[var(--shadow)]">
          <h1 className="text-center text-2xl font-extrabold leading-tight text-[var(--ink)]">
            Interests?
          </h1>
        </div>
      </div>

      <div className="space-y-2.5 overflow-y-auto pb-2">
        {INTEREST_CATEGORIES.map((cat) => {
          const selected = interests.includes(cat.id);
          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onToggle(cat.id)}
              whileTap={{ scale: 0.985 }}
              className={cn(
                "relative flex w-full items-center gap-3 overflow-hidden rounded-[22px] border bg-white p-3.5 text-left shadow-sm transition",
                selected
                  ? "border-[var(--blue)] shadow-[var(--shadow)] ring-2 ring-[var(--blue)]/20"
                  : "border-[var(--border)]",
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg)] text-xl">
                {cat.icon}
              </span>
              <div className="min-w-0 flex-1 pr-8 text-sm font-extrabold text-[var(--ink)]">
                {cat.title}
              </div>

              <AnimatePresence>
                {selected && (
                  <motion.span
                    key="check"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                    className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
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
