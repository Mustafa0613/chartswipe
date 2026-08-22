"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useGameStore } from "@/lib/store";
import type { GameMode, Scenario } from "@/lib/types";
import { getMarketSeries, INDICATOR_LABEL, type MarketSeries } from "@/lib/market";
import {
  learningFocusForConcept,
  learningFocusForScenario,
} from "@/lib/review-hints";
import { StockChart } from "./stock-chart";
import { ResearchPanel, ResearchDrawer } from "./research-panel";
import { PredictionControls } from "./prediction-controls";
import { ResultScreen } from "./result-screen";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import { Neko } from "@/components/neko/neko";
import { cn } from "@/lib/utils";
import { ExitConfirmModal } from "./exit-confirm";
import { SessionConfetti } from "./session-confetti";
import {
  MistakeReviewIntro,
  ReviewCompleteCard,
  ReviewCorrectCard,
  ReviewExplainCard,
  ReviewFocusBanner,
  ReviewProgress,
} from "./mistake-review";
import { Sparkles, X } from "lucide-react";
import type { NekoMood } from "@/lib/neko-types";

/** Session accuracy tiers — great aligns with beat-market (≥80%). */
type SessionOutcome = "great" | "ok" | "struggling";

function getSessionOutcome(correct: number, total: number): SessionOutcome {
  if (total <= 0) return "ok";
  const accuracy = correct / total;
  if (accuracy >= 0.8) return "great";
  if (accuracy >= 0.4) return "ok";
  return "struggling";
}

const SESSION_OUTCOME_COPY: Record<
  SessionOutcome,
  {
    eyebrow: string;
    title: string;
    bubble: string;
    mood: NekoMood;
    celebrate: boolean;
  }
> = {
  great: {
    eyebrow: "Great session",
    title: "Lesson crushed!",
    bubble: "You're learning fast!",
    mood: "celebrate",
    celebrate: true,
  },
  ok: {
    eyebrow: "Session done",
    title: "Solid practice",
    bubble: "Nice work today!",
    mood: "happy",
    celebrate: false,
  },
  struggling: {
    eyebrow: "Keep going",
    title: "Tough charts",
    bubble: "Review helps — let's go!",
    mood: "encourage",
    celebrate: false,
  },
};

/** Give the chart every pixel the viewport can spare. */
function useChartHeight() {
  const [height, setHeight] = useState(420);
  useEffect(() => {
    const compute = () =>
      setHeight(Math.max(300, Math.min(580, window.innerHeight - 340)));
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);
  return height;
}

function formatMoney(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function formatSigned(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatMoney(Math.abs(value))}`;
}

export function PlaySession({ mode }: { mode: GameMode }) {
  const router = useRouter();
  const session = useGameStore((s) => s.session);
  const startSession = useGameStore((s) => s.startSession);
  const openResearch = useGameStore((s) => s.openResearch);
  const submitPrediction = useGameStore((s) => s.submitPrediction);
  const submitConcept = useGameStore((s) => s.submitConcept);
  const advanceAfterResult = useGameStore((s) => s.advanceAfterResult);
  const beginMistakeReview = useGameStore((s) => s.beginMistakeReview);
  const submitReviewPrediction = useGameStore((s) => s.submitReviewPrediction);
  const submitReviewConcept = useGameStore((s) => s.submitReviewConcept);
  const advanceReview = useGameStore((s) => s.advanceReview);
  const endSession = useGameStore((s) => s.endSession);
  const profile = useGameStore((s) => s.profile);
  const nekoSkin = profile.nekoSkin ?? "classic";
  const easyMode = profile.onboarding?.experience === "beginner";

  const [researchOpen, setResearchOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [conceptFeedback, setConceptFeedback] = useState<{
    correct: boolean;
    explanation: string;
  } | null>(null);

  useEffect(() => {
    if (!session || session.mode !== mode) {
      startSession(mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center font-bold text-[var(--ink-muted)]">
        Loading…
      </div>
    );
  }

  if (session.phase === "complete") {
    const didReview =
      session.originalTotal > 0 && session.mistakes.length > 0;

    if (didReview) {
      return (
        <ReviewCompleteCard
          originalCorrect={session.originalCorrect}
          originalTotal={session.originalTotal}
          reviewCorrect={session.reviewCorrect}
          reviewTotal={session.reviewTotal}
          totalXp={session.sessionXp}
          reviewXp={session.reviewXp}
          coinsBonus={session.sessionMarketCash}
          streak={profile.streak}
          sessionPnl={session.sessionPnl}
          portfolioValue={profile.portfolioValue}
          nekoSkin={nekoSkin}
          showEndless={mode === "daily"}
          onHub={() => {
            endSession();
            router.push("/");
          }}
          onEndless={() => {
            endSession();
            router.push("/play/endless");
          }}
        />
      );
    }

    const outcome = getSessionOutcome(
      session.sessionCorrect,
      session.sessionTotal,
    );
    const copy = SESSION_OUTCOME_COPY[outcome];

    return (
      <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col justify-center overflow-hidden px-5 py-10">
        <SessionConfetti active={copy.celebrate} />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="game-card relative z-10 p-8 text-center"
        >
          <div className="mb-4 flex justify-center">
            <Neko
              skin={nekoSkin}
              mood={copy.mood}
              size={110}
              showBubble
              bubbleText={copy.bubble}
            />
          </div>
          <div
            className={cn(
              "mb-3 text-xs font-extrabold uppercase tracking-wide",
              outcome === "great"
                ? "text-[var(--success)]"
                : "text-[var(--blue)]",
            )}
          >
            {copy.eyebrow}
          </div>
          <h1 className="text-3xl font-extrabold">{copy.title}</h1>
          <p className="mt-2 text-sm font-semibold text-[var(--ink-soft)]">
            {session.sessionCorrect}/{session.sessionTotal} correct
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2 text-left">
            <SummaryStat
              label="P&L"
              value={formatSigned(session.sessionPnl)}
              tone={session.sessionPnl >= 0 ? "up" : "down"}
            />
            <SummaryStat
              label="Balance"
              value={formatMoney(profile.portfolioValue)}
            />
            <SummaryStat
              label="Win"
              value={`${session.sessionCorrect}/${session.sessionTotal}`}
            />
            <SummaryStat
              label="XP"
              value={`+${session.sessionXp}`}
            />
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Button
              size="lg"
              onClick={() => {
                endSession();
                router.push("/");
              }}
            >
              Home
            </Button>
            {mode === "daily" && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  endSession();
                  router.push("/play/endless");
                }}
              >
                Endless practice
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (session.phase === "review-intro") {
    return (
      <div className="mx-auto min-h-dvh max-w-3xl px-4 pb-10 pt-4 md:px-6">
        <MistakeReviewIntro
          mistakeCount={session.mistakes.length}
          nekoSkin={nekoSkin}
          onStart={beginMistakeReview}
        />
      </div>
    );
  }

  if (session.phase === "review-result") {
    return (
      <div className="mx-auto min-h-dvh max-w-3xl px-4 pb-10 pt-8 md:px-6">
        <ReviewCorrectCard
          xpEarned={session.reviewLastXp}
          nekoSkin={nekoSkin}
          onContinue={advanceReview}
        />
      </div>
    );
  }

  if (session.phase === "review-explain") {
    const explainItem = session.reviewQueue[session.reviewIndex];
    return (
      <div className="mx-auto min-h-dvh max-w-3xl px-4 pb-10 pt-8 md:px-6">
        <ReviewExplainCard
          explanation={
            session.reviewExplainText ??
            "The tape had a different story."
          }
          nekoSkin={nekoSkin}
          onContinue={advanceReview}
          series={
            explainItem?.kind === "scenario"
              ? getMarketSeries(explainItem.scenario, explainItem.seed)
              : undefined
          }
        />
      </div>
    );
  }

  const isReview = session.phase === "review";
  const item = isReview
    ? session.reviewQueue[session.reviewIndex]
    : session.items[session.index];
  const progressPct = isReview
    ? ((session.reviewIndex + 1) / Math.max(1, session.reviewQueue.length)) *
      100
    : ((session.index + (session.phase === "result" ? 1 : 0)) /
        Math.max(1, session.items.length)) *
      100;

  const remaining =
    session.mode === "endless"
      ? 3
      : isReview
        ? Math.max(0, session.reviewQueue.length - session.reviewIndex - 1)
        : Math.max(
            0,
            session.items.length -
              session.index -
              (session.phase === "result" ? 1 : 0),
          );

  function requestExit() {
    setExitOpen(true);
  }

  function confirmExit() {
    setExitOpen(false);
    endSession();
    router.push("/");
  }

  const reviewFocus =
    isReview && item?.kind === "scenario"
      ? learningFocusForScenario(item.scenario, item.seed)
      : isReview && item?.kind === "concept"
        ? learningFocusForConcept(item.question)
        : null;

  const activeSeries =
    item?.kind === "scenario"
      ? getMarketSeries(item.scenario, item.seed)
      : null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-3 pb-5 pt-3 md:px-6">
      <ExitConfirmModal
        open={exitOpen}
        sessionXp={session.sessionXp}
        remainingChallenges={remaining}
        onStay={() => setExitOpen(false)}
        onLeave={confirmExit}
      />
      <header className="mb-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={requestExit}
          aria-label="Exit session"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] transition active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--gray)]">
            <motion.div
              className={cn(
                "h-full rounded-full",
                isReview ? "bg-[var(--gold)]" : "bg-[var(--blue)]",
              )}
              animate={{
                width: `${session.mode === "endless" && !isReview ? 100 : progressPct}%`,
              }}
              transition={{ type: "spring", stiffness: 220, damping: 30 }}
            />
          </div>
        </div>
        <span className="shrink-0 text-xs font-extrabold text-[var(--ink-muted)]">
          {isReview
            ? `${session.reviewIndex + 1}/${session.reviewQueue.length}`
            : `${Math.min(session.index + 1, session.items.length)}/${
                session.mode === "endless" ? "∞" : session.items.length
              }`}
        </span>
      </header>

      {session.phase === "result" &&
        item?.kind === "scenario" &&
        session.lastResult &&
        activeSeries && (
          <ResultScreen
            scenario={item.scenario}
            series={activeSeries}
            result={session.lastResult}
            portfolioValue={profile.portfolioValue}
            nekoSkin={nekoSkin}
            onContinue={advanceAfterResult}
            continueLabel={mode === "endless" ? "Next chart" : "Continue"}
          />
        )}

      {session.phase === "concept" && item?.kind === "concept" && (
        <ConceptRound
          prompt={item.question.prompt}
          options={item.question.options}
          feedback={conceptFeedback}
          onAnswer={(idx) => {
            const res = submitConcept(idx);
            setConceptFeedback(res);
          }}
          onContinue={() => {
            setConceptFeedback(null);
            advanceAfterResult();
          }}
        />
      )}

      {isReview && item?.kind === "concept" && (
        <motion.div
          key={`review-concept-${session.reviewIndex}`}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <ReviewProgress
            current={session.reviewIndex}
            total={session.reviewQueue.length}
          />
          {reviewFocus && <ReviewFocusBanner text={reviewFocus} />}
          <ConceptRound
            prompt={item.question.prompt}
            options={item.question.options}
            feedback={null}
            reviewMode
            onAnswer={(idx) => {
              submitReviewConcept(idx);
            }}
            onContinue={() => {}}
          />
        </motion.div>
      )}

      {(isReview || session.phase === "research" || session.phase === "predict") &&
        item?.kind === "scenario" &&
        activeSeries && (
          <PlayRound
            key={isReview ? `review-${session.reviewIndex}` : item.seed}
            scenario={item.scenario}
            series={activeSeries}
            nekoSkin={nekoSkin}
            easyMode={easyMode}
            reviewFocus={isReview ? reviewFocus : null}
            reviewProgress={
              isReview
                ? {
                    current: session.reviewIndex,
                    total: session.reviewQueue.length,
                  }
                : null
            }
            researchOpen={researchOpen}
            setResearchOpen={setResearchOpen}
            researchUsed={session.researchUsed}
            openResearch={openResearch}
            onPredict={isReview ? submitReviewPrediction : submitPrediction}
          />
        )}
    </div>
  );
}

function PlayRound({
  scenario,
  series,
  nekoSkin,
  easyMode,
  reviewFocus,
  reviewProgress,
  researchOpen,
  setResearchOpen,
  researchUsed,
  openResearch,
  onPredict,
}: {
  scenario: Scenario;
  series: MarketSeries;
  nekoSkin: import("@/lib/types").NekoSkin;
  easyMode: boolean;
  reviewFocus: string | null;
  reviewProgress: { current: number; total: number } | null;
  researchOpen: boolean;
  setResearchOpen: (v: boolean) => void;
  researchUsed: import("@/lib/types").ResearchType[];
  openResearch: (t: import("@/lib/types").ResearchType) => void;
  onPredict: (
    d: import("@/lib/types").PredictionDirection,
    c: import("@/lib/types").Confidence,
    stake: import("@/lib/types").StakeAmount,
  ) => void;
}) {
  const chartHeight = useChartHeight();
  const isReview = !!reviewProgress;
  const portfolioValue = useGameStore((s) => s.profile.portfolioValue);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="flex flex-1 flex-col gap-2.5"
    >
      {reviewProgress && (
        <ReviewProgress
          current={reviewProgress.current}
          total={reviewProgress.total}
        />
      )}
      {reviewFocus && <ReviewFocusBanner text={reviewFocus} />}

      <div className="game-card overflow-hidden p-1.5">
        <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white">
              {series.meta.short}
            </span>
            {series.indicators.map((id) => (
              <span
                key={id}
                className="rounded-md bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-muted)]"
              >
                {INDICATOR_LABEL[id]}
              </span>
            ))}
          </div>
          {easyMode && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
              {scenario.sector}
            </span>
          )}
        </div>
        <StockChart series={series} height={chartHeight} easyMode={easyMode} />
      </div>

      <div className="flex items-center gap-2">
        <Neko skin={nekoSkin} mood={isReview ? "encourage" : "think"} size={44} />
        <p className="flex-1 text-xs font-bold text-[var(--ink-soft)]">
          {isReview ? "Try again." : "Set your conviction."}
        </p>
        <button
          type="button"
          onClick={() => setResearchOpen(true)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[var(--blue)] shadow-sm transition active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Research
        </button>
      </div>

      <PredictionControls
        onPredict={onPredict}
        portfolioValue={portfolioValue}
      />

      <ResearchDrawer
        open={researchOpen}
        onClose={() => setResearchOpen(false)}
      >
        <ResearchPanel
          scenario={scenario}
          unlocked={researchUsed}
          onUnlock={openResearch}
          indicators={series.indicators}
          candles={series.before}
          nekoSkin={nekoSkin}
          hideIdentity
        />
      </ResearchDrawer>
    </motion.div>
  );
}

function SummaryStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
}) {
  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
      <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 text-sm font-extrabold",
          tone === "up"
            ? "text-[var(--success)]"
            : tone === "down"
              ? "text-[var(--red)]"
              : "text-[var(--ink)]",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function ConceptRound({
  prompt,
  options,
  feedback,
  onAnswer,
  onContinue,
  reviewMode = false,
}: {
  prompt: string;
  options: string[];
  feedback: { correct: boolean; explanation: string } | null;
  onAnswer: (index: number) => void;
  onContinue: () => void;
  reviewMode?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl space-y-5 pt-6"
    >
      <div className="text-center">
        <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wide text-[var(--blue)]">
          {reviewMode ? "Review" : "Quiz"}
        </div>
        <h2 className="text-2xl font-extrabold">{prompt}</h2>
      </div>
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            disabled={!!feedback}
            onClick={() => onAnswer(options.indexOf(opt))}
            className="w-full rounded-3xl border border-[var(--border)] bg-white px-4 py-3 text-left text-sm font-semibold transition hover:border-[var(--blue)] hover:bg-[var(--blue-soft)] disabled:opacity-70"
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback && !reviewMode && (
        <Surface tone="blue" className="space-y-3 p-4">
          <p
            className={
              feedback.correct
                ? "font-extrabold text-[var(--success)]"
                : "font-extrabold text-[var(--red)]"
            }
          >
            {feedback.correct ? "Nice work" : "Not quite"}
          </p>
          <p className="text-sm text-[var(--ink-soft)]">{feedback.explanation}</p>
          <Button className="w-full" onClick={onContinue}>
            Continue
          </Button>
        </Surface>
      )}
    </motion.div>
  );
}
