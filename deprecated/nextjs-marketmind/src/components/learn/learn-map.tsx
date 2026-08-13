"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ACADEMY_PATH, LESSON_CONTENT, getLessonById } from "@/lib/lessons";
import { pickLessonQuotes, type InvestorQuote } from "@/lib/investor-quotes";
import { useGameStore } from "@/lib/store";
import { Neko } from "@/components/neko/neko";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import { FadeUp } from "@/components/motion/fade-up";
import { cn } from "@/lib/utils";
import { Lock, Star, Check } from "lucide-react";

export function LearnMap() {
  const profile = useGameStore((s) => s.profile);
  const completeLesson = useGameStore((s) => s.completeLesson);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const completed = useMemo(
    () => new Set(profile.completedLessons ?? []),
    [profile.completedLessons],
  );

  const flat = useMemo(
    () =>
      ACADEMY_PATH.flatMap((u) =>
        u.lessons.map((lesson, i) => ({
          ...lesson,
          unit: u,
          globalIndex:
            ACADEMY_PATH.slice(0, ACADEMY_PATH.indexOf(u)).reduce(
              (n, x) => n + x.lessons.length,
              0,
            ) + i,
        })),
      ),
    [],
  );

  function isUnlocked(globalIndex: number, id: string) {
    if (completed.has(id)) return true;
    if (globalIndex === 0) return true;
    const prev = flat[globalIndex - 1];
    return prev ? completed.has(prev.id) : false;
  }

  const active = activeLessonId ? getLessonById(activeLessonId) : null;
  const content = activeLessonId ? LESSON_CONTENT[activeLessonId] : null;

  return (
    <div className="mx-auto max-w-lg px-4 py-6 pb-28">
      <FadeUp>
        <header className="mb-6 text-center">
          <p className="font-pixel text-[8px] text-[var(--blue-deep)]">
            INVESTMENT ACADEMY
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Learn path</h1>
          <p className="mt-1 text-sm font-semibold text-[var(--ink-soft)]">
            Tap a glowing node — Neko walks with you
          </p>
          <div className="mt-4 flex justify-end">
            <Neko
              skin={profile.nekoSkin ?? "classic"}
              mood="think"
              size={96}
              showBubble
              bubbleText="Pick a lesson, friend!"
              side="right"
            />
          </div>
        </header>
      </FadeUp>

      <div className="relative mx-auto max-w-sm">
        <div className="absolute bottom-8 left-1/2 top-8 w-1.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--blue)] via-[var(--gold)] to-[var(--success)] opacity-70" />

        <ul className="relative space-y-8">
          {ACADEMY_PATH.map((unit) => (
            <li key={unit.id}>
              <div
                className="relative z-10 mx-auto mb-5 w-fit rounded-full border-2 px-4 py-1.5 font-pixel text-[8px] text-[var(--ink)]"
                style={{
                  background: unit.color,
                  borderColor: "white",
                  boxShadow: "0 8px 20px rgba(90,70,160,0.12)",
                }}
              >
                LV {unit.level} · {unit.title.toUpperCase()}
              </div>

              <div className="space-y-6">
                {unit.lessons.map((lesson, i) => {
                  const globalIndex =
                    ACADEMY_PATH.slice(
                      0,
                      ACADEMY_PATH.findIndex((u) => u.id === unit.id),
                    ).reduce((n, x) => n + x.lessons.length, 0) + i;
                  const done = completed.has(lesson.id);
                  const unlocked = isUnlocked(globalIndex, lesson.id);
                  const side =
                    i % 2 === 0 ? "translate-x-[-42%]" : "translate-x-[42%]";

                  return (
                    <div key={lesson.id} className="flex justify-center">
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={cn(
                          "relative z-10 flex w-[200px] flex-col items-center gap-2 transition",
                          side,
                          !unlocked && "opacity-55",
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-16 w-16 items-center justify-center rounded-full border-4 bg-white shadow-[var(--shadow)]",
                            done && "border-[var(--success)] streak-glow",
                            unlocked && !done && "border-[var(--blue)]",
                            !unlocked && "border-[var(--gray-deep)]",
                          )}
                          style={
                            done
                              ? { boxShadow: `0 0 0 4px ${unit.color}55` }
                              : undefined
                          }
                        >
                          {!unlocked ? (
                            <Lock className="h-6 w-6 text-[var(--ink-muted)]" />
                          ) : done ? (
                            <Check className="h-7 w-7 text-[var(--success)]" />
                          ) : (
                            <Star className="h-6 w-6 text-[var(--blue-deep)]" />
                          )}
                        </div>
                        <div className="rounded-2xl border-2 border-[var(--gray)] bg-white px-3 py-2 text-center shadow-sm">
                          <div className="text-sm font-extrabold leading-tight">
                            {lesson.title}
                          </div>
                          <div className="mt-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                            {lesson.description}
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {active && (
          <LessonModal
            lessonId={active.id}
            title={active.title}
            description={active.description}
            kind={active.kind}
            xp={active.xpReward}
            done={completed.has(active.id)}
            tips={
              content?.tips ?? [
                "Neko is still writing this lesson — try practice mode!",
              ]
            }
            quiz={content?.quiz}
            practiceMode={active.practiceMode}
            onClose={() => setActiveLessonId(null)}
            onCompleteConcept={(correct) => {
              if (!completed.has(active.id)) {
                completeLesson(
                  active.id,
                  correct ? active.xpReward : Math.round(active.xpReward * 0.4),
                );
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function QuoteCard({ quote, label }: { quote: InvestorQuote; label: string }) {
  return (
    <div className="rounded-[22px] border border-[var(--border)] bg-[var(--bg)] px-4 py-4">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        {label}
      </p>
      <blockquote className="mt-2 text-[15px] font-semibold leading-snug text-[var(--ink)]">
        “{quote.text}”
      </blockquote>
      <p className="mt-3 text-xs font-bold text-[var(--blue-deep)]">
        — {quote.author}
      </p>
    </div>
  );
}

function LessonModal({
  lessonId,
  title,
  description,
  kind,
  xp,
  done,
  tips,
  quiz,
  practiceMode,
  onClose,
  onCompleteConcept,
}: {
  lessonId: string;
  title: string;
  description: string;
  kind: "concept" | "practice";
  xp: number;
  done: boolean;
  tips: string[];
  quiz?: {
    prompt: string;
    options: string[];
    correct: number;
    explain: string;
  };
  practiceMode?: "daily" | "endless" | "events";
  onClose: () => void;
  onCompleteConcept: (correct: boolean) => void;
}) {
  const profile = useGameStore((s) => s.profile);
  const quotes = useMemo(
    () => pickLessonQuotes(`${lessonId}-${Date.now() % 10_000}`),
    [lessonId],
  );
  const [step, setStep] = useState<"loading" | "learn" | "quiz" | "done">(
    kind === "concept" ? "loading" : "learn",
  );
  const [picked, setPicked] = useState<number | null>(null);
  const [missFeedback, setMissFeedback] = useState(false);
  const [order, setOrder] = useState<number[]>([]);

  useEffect(() => {
    if (step !== "loading") return;
    const t = window.setTimeout(() => setStep("learn"), 2200);
    return () => window.clearTimeout(t);
  }, [step]);

  function shuffleOrder(n: number) {
    const indices = Array.from({ length: n }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--ink)]/30 p-4 backdrop-blur-sm sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-[32px] border-2 border-[var(--blue)] bg-white p-5 shadow-[var(--shadow-lg)]"
        onClick={(e) => e.stopPropagation()}
      >
        {step !== "loading" && (
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-pixel text-[7px] text-[var(--blue-deep)]">
                {kind === "practice" ? "CHALLENGE" : "LESSON"} · +{xp} XP
              </div>
              <h2 className="font-display text-xl font-extrabold">{title}</h2>
              <p className="text-sm text-[var(--ink-soft)]">{description}</p>
            </div>
            <Neko
              skin={profile.nekoSkin ?? "classic"}
              mood={
                step === "done" ? "happy" : missFeedback ? "encourage" : "think"
              }
              size={72}
              side="right"
              className="shrink-0"
            />
          </div>
        )}

        {kind === "practice" ? (
          <div className="mt-5 space-y-3">
            <QuoteCard quote={quotes.opening} label="Market wisdom" />
            <p className="text-sm font-semibold text-[var(--ink-soft)]">
              Jump into a live market challenge. Neko will coach you after each
              call.
            </p>
            <Link href={`/play/${practiceMode ?? "endless"}`} onClick={onClose}>
              <Button size="lg" className="w-full">
                Start challenge
              </Button>
            </Link>
            <Button variant="ghost" className="w-full" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : step === "loading" ? (
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Loading lesson
            </p>
            <QuoteCard quote={quotes.opening} label="Market wisdom" />
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-[var(--blue)]"
                  animate={{ opacity: [0.25, 1, 0.25] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: i * 0.18,
                  }}
                />
              ))}
            </div>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setStep("learn")}
            >
              Continue
            </Button>
          </div>
        ) : step === "learn" ? (
          <div className="mt-5 space-y-3">
            {tips.map((t) => (
              <Surface
                key={t}
                tone="blue"
                className="p-3 text-sm font-semibold text-[var(--ink-soft)]"
              >
                {t}
              </Surface>
            ))}
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (quiz) {
                  setOrder(shuffleOrder(quiz.options.length));
                  setPicked(null);
                  setMissFeedback(false);
                  setStep("quiz");
                } else {
                  onCompleteConcept(true);
                  setStep("done");
                }
              }}
            >
              {quiz ? "Quick check" : done ? "Review done" : "Collect XP"}
            </Button>
          </div>
        ) : step === "quiz" && quiz ? (
          <div className="mt-5 space-y-3">
            <p className="font-bold">{quiz.prompt}</p>
            {order.map((origIdx) => {
              const opt = quiz.options[origIdx];
              return (
                <button
                  key={origIdx}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(origIdx);
                    const ok = origIdx === quiz.correct;
                    if (ok) {
                      setMissFeedback(false);
                      onCompleteConcept(true);
                      setTimeout(() => setStep("done"), 650);
                    } else {
                      setMissFeedback(true);
                      setTimeout(() => {
                        setPicked(null);
                        setMissFeedback(false);
                        setOrder(shuffleOrder(quiz.options.length));
                      }, 900);
                    }
                  }}
                  className={cn(
                    "w-full rounded-2xl border-2 px-3 py-3 text-left text-sm font-semibold",
                    picked === origIdx
                      ? origIdx === quiz.correct
                        ? "border-[var(--success-deep)] bg-[var(--blue-soft)]"
                        : "border-[var(--danger-deep)] bg-[var(--red-soft)]"
                      : "border-[var(--gray)] bg-white",
                  )}
                >
                  {opt}
                </button>
              );
            })}
            {missFeedback && (
              <div className="rounded-2xl border-2 border-[var(--danger-deep)] bg-[var(--red-soft)] px-3 py-3 text-center">
                <p className="font-bold text-[var(--danger-deep)]">Not quite</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--ink-soft)]">
                  Try again
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex justify-end text-center">
              <Neko
                skin={profile.nekoSkin ?? "classic"}
                mood="celebrate"
                size={88}
                side="right"
              />
            </div>
            <p className="mt-2 text-center font-pixel text-[10px] text-[var(--blue-deep)]">
              +{xp} XP · Lesson clear
            </p>
            <QuoteCard quote={quotes.closing} label="Closing thought" />
            <Button size="lg" className="w-full" onClick={onClose}>
              Back to path
            </Button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
