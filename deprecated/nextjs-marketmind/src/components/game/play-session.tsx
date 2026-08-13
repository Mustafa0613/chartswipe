"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/lib/store";
import type { GameMode, Scenario } from "@/lib/types";
import { getMarketSeries, loadMarketSeries, INDICATOR_LABEL, type MarketSeries } from "@/lib/market";
import {
  learningFocusForConcept,
  learningFocusForScenario,
} from "@/lib/review-hints";
import { StockChart } from "./stock-chart";
import {
  TapeSwipeOverlay,
  TapeTradeButtons,
  TapeWagerBar,
  useTapeSwipe,
} from "./prediction-controls";
import { ResultScreen } from "./result-screen";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import { CompanyLogo } from "@/components/ui/company-logo";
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
import { Clock, X } from "lucide-react";
import type { NekoMood } from "@/lib/neko-types";

/** Seconds to read the tape and call before a timed-out desk fee. */
const ROUND_SECONDS = 12;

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

/** Prefer live MarketData/Yahoo OHLC; fall back to synthetic while loading. */
function useLiveMarketSeries(
  scenario: Scenario | null | undefined,
  seed: string | undefined,
): { series: MarketSeries | null; loading: boolean } {
  const fallback = useMemo(() => {
    if (!scenario) return null;
    return getMarketSeries(scenario, seed);
  }, [scenario, seed]);

  const [series, setSeries] = useState<MarketSeries | null>(fallback);
  const [loading, setLoading] = useState(!!scenario);

  useEffect(() => {
    if (!scenario) {
      setSeries(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setSeries(fallback);
    void loadMarketSeries(scenario, seed).then((live) => {
      if (!cancelled) {
        setSeries(live);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [scenario, seed, fallback]);

  return { series, loading };
}

/** Ten dashes that fill as the session advances. */
function SegmentedProgress({
  total,
  filled,
  tone,
}: {
  total: number;
  filled: number;
  tone: string;
}) {
  const segments = Math.min(24, Math.max(1, total));
  const lit = Math.round((filled / Math.max(1, total)) * segments);
  return (
    <div className="mt-2 flex gap-1">
      {Array.from({ length: segments }, (_, i) => (
        <motion.div
          key={i}
          className="h-[3px] flex-1 rounded-full"
          animate={{
            backgroundColor: i < lit ? tone : "var(--tape-line-soft)",
            boxShadow: i < lit ? `0 0 8px ${tone}` : "none",
          }}
          transition={{ duration: 0.25 }}
        />
      ))}
    </div>
  );
}

/** Countdown — auto-fires onExpire at 0. */
function RoundCountdown({
  resetKey,
  seconds = ROUND_SECONDS,
  onExpire,
  active = true,
}: {
  resetKey: string;
  seconds?: number;
  onExpire?: () => void;
  active?: boolean;
}) {
  const [left, setLeft] = useState(seconds);
  const expired = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!active) {
      expired.current = false;
      setLeft(seconds);
      return;
    }
    expired.current = false;
    setLeft(seconds);
    const id = window.setInterval(() => {
      setLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resetKey, seconds, active]);

  // Fire expire after paint — never inside a setState updater (that updates
  // PlayRound while RoundCountdown is rendering and blows up the layout).
  useEffect(() => {
    if (!active || left > 0 || expired.current) return;
    expired.current = true;
    const t = window.setTimeout(() => onExpireRef.current?.(), 0);
    return () => window.clearTimeout(t);
  }, [left, active]);

  if (!active) return null;
  const urgent = left <= 3;
  return (
    <span
      className={cn(
        "tape-mono inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
        urgent
          ? "border-[var(--tape-short)] text-[var(--tape-short)]"
          : "border-[var(--tape-line)] text-[var(--tape-accent)]",
      )}
    >
      <Clock className="h-3 w-3" />
      0:{String(left).padStart(2, "0")}
    </span>
  );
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

/** Map authored market-cap strings onto TAPE-V3 chip labels. */
function capSizeLabel(marketCap: string): string {
  const raw = marketCap.trim().toUpperCase();
  if (raw.includes("MEGA") || raw.includes("LARGE") || raw.includes("MID") || raw.includes("SMALL")) {
    return raw;
  }
  const n = parseFloat(raw.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return "MID CAP";
  if (raw.includes("T") || n >= 1000) return "MEGA CAP";
  if (raw.includes("B")) {
    if (n >= 200) return "LARGE CAP";
    if (n >= 10) return "MID CAP";
    return "SMALL CAP";
  }
  if (raw.includes("M")) return "MICRO CAP";
  return "MID CAP";
}

export function PlaySession({ mode }: { mode: GameMode }) {
  const router = useRouter();
  const session = useGameStore((s) => s.session);
  const startSession = useGameStore((s) => s.startSession);
  const submitPrediction = useGameStore((s) => s.submitPrediction);
  const submitConcept = useGameStore((s) => s.submitConcept);
  const advanceAfterResult = useGameStore((s) => s.advanceAfterResult);
  const beginMistakeReview = useGameStore((s) => s.beginMistakeReview);
  const submitReviewPrediction = useGameStore((s) => s.submitReviewPrediction);
  const submitReviewConcept = useGameStore((s) => s.submitReviewConcept);
  const advanceReview = useGameStore((s) => s.advanceReview);
  const endSession = useGameStore((s) => s.endSession);
  const dismissAfkPrompt = useGameStore((s) => s.dismissAfkPrompt);
  const profile = useGameStore((s) => s.profile);
  const nekoSkin = profile.nekoSkin ?? "classic";
  const easyMode = profile.onboarding?.experience === "beginner";

  const [exitOpen, setExitOpen] = useState(false);
  const [conceptFeedback, setConceptFeedback] = useState<{
    correct: boolean;
    explanation: string;
  } | null>(null);
  const roundExpireRef = useRef<(() => void) | null>(null);
  const registerRoundExpire = useCallback((fn: (() => void) | null) => {
    roundExpireRef.current = fn;
  }, []);

  useEffect(() => {
    if (!session || session.mode !== mode) {
      startSession(mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const liveTarget = useMemo(() => {
    if (!session) return { scenario: null as Scenario | null, seed: undefined as string | undefined };
    const reviewing =
      session.phase === "review" ||
      session.phase === "review-explain" ||
      session.phase === "review-result";
    const item = reviewing
      ? session.reviewQueue[session.reviewIndex]
      : session.items[session.index];
    if (item?.kind === "scenario") {
      return { scenario: item.scenario, seed: item.seed };
    }
    return { scenario: null, seed: undefined };
  }, [session]);

  const { series: activeSeries } = useLiveMarketSeries(
    liveTarget.scenario,
    liveTarget.seed,
  );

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
          <div className="mb-4 flex justify-end">
            <Neko
              skin={nekoSkin}
              mood={copy.mood}
              size={96}
              showBubble
              bubbleText={copy.bubble}
              side="right"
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
      <div className="mx-auto min-h-dvh max-w-md px-4 pb-10 pt-4">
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
      <div className="mx-auto min-h-dvh max-w-md px-4 pb-10 pt-8">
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
      <div className="mx-auto min-h-dvh max-w-md px-4 pb-10 pt-8">
        <ReviewExplainCard
          explanation={
            session.reviewExplainText ??
            "The tape had a different story."
          }
          nekoSkin={nekoSkin}
          onContinue={advanceReview}
          series={
            explainItem?.kind === "scenario" ? activeSeries ?? undefined : undefined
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

  const totalCount = isReview
    ? session.reviewQueue.length
    : session.items.length;
  const roundLabel = String(
    isReview
      ? session.reviewIndex + 1
      : Math.min(session.index + 1, session.items.length),
  ).padStart(2, "0");
  const totalLabel =
    session.mode === "endless" && !isReview
      ? "∞"
      : String(totalCount).padStart(2, "0");

  return (
    <div className="tape flex h-full min-h-0 w-full flex-col overflow-hidden px-3 pb-3 pt-2">
      <ExitConfirmModal
        open={exitOpen}
        sessionXp={session.sessionXp}
        remainingChallenges={remaining}
        onStay={() => setExitOpen(false)}
        onLeave={confirmExit}
      />
      <AfkPromptModal
        open={!!session.afkPrompt}
        onHere={dismissAfkPrompt}
      />
      <header className="mb-1.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={requestExit}
            aria-label="Exit session"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] border border-[var(--tape-line)] text-[var(--tape-dim)] transition active:scale-90"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="tape-label">{isReview ? "Review" : "Round"}</div>
            <div className="tape-mono mt-0.5 text-[13px] font-bold text-[var(--tape-text)]">
              {roundLabel}
              <span className="text-[var(--tape-faint)]"> / {totalLabel}</span>
            </div>
          </div>

          <RoundCountdown
            resetKey={`${session.index}-${session.reviewIndex}-${session.phase}`}
            active={
              item?.kind === "scenario" &&
              (isReview ||
                session.phase === "research" ||
                session.phase === "predict")
            }
            onExpire={() => roundExpireRef.current?.()}
          />

          <div className="shrink-0 text-right">
            <div className="tape-label">Bank</div>
            <div className="tape-mono mt-0.5 text-[13px] font-bold text-[var(--tape-text)]">
              {formatMoney(profile.portfolioValue)}
            </div>
          </div>
        </div>

        <SegmentedProgress
          total={session.mode === "endless" ? 10 : Math.max(1, totalCount)}
          filled={
            session.mode === "endless" && !isReview
              ? 10
              : Math.round((progressPct / 100) * Math.max(1, totalCount))
          }
          tone={isReview ? "var(--tape-skip)" : "var(--tape-accent)"}
        />
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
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
          roundKey={`concept-${session.index}`}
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
          className="min-h-0 flex-1 space-y-3 overflow-hidden"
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
            roundKey={`review-concept-${session.reviewIndex}`}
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
            registerExpire={registerRoundExpire}
            onPredict={(direction, confidence, stake, opts) => {
              const live =
                activeSeries && activeSeries.dataSource !== "synthetic"
                  ? {
                      actualMovePercent: activeSeries.actualMovePercent,
                      correctDirection: activeSeries.correctDirection,
                    }
                  : undefined;
              if (isReview) {
                submitReviewPrediction(direction, confidence, stake, live);
              } else {
                submitPrediction(direction, confidence, stake, live, opts);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

function PlayRound({
  scenario,
  series,
  easyMode,
  reviewFocus,
  reviewProgress,
  registerExpire,
  onPredict,
}: {
  scenario: Scenario;
  series: MarketSeries;
  easyMode: boolean;
  reviewFocus: string | null;
  reviewProgress: { current: number; total: number } | null;
  registerExpire: (fn: (() => void) | null) => void;
  onPredict: (
    d: import("@/lib/types").PredictionDirection,
    c: import("@/lib/types").Confidence,
    stake: import("@/lib/types").StakeAmount,
    opts?: { timedOut?: boolean },
  ) => void;
}) {
  const isReview = !!reviewProgress;
  const portfolioValue = useGameStore((s) => s.profile.portfolioValue);
  const tape = useTapeSwipe({ onPredict, portfolioValue });

  useEffect(() => {
    const expire = () => {
      if (tape.committed) return;
      // Review: soft skip. Main desk: timed-out desk fee.
      if (isReview) tape.commitSide("skip");
      else tape.commitTimeout();
    };
    registerExpire(expire);
    return () => registerExpire(null);
  }, [isReview, registerExpire, tape.committed, tape.commitSide, tape.commitTimeout]);

  const signals = series.indicators
    .filter((id) => id !== "volume")
    .map((id) => INDICATOR_LABEL[id])
    .join(" · ");
  const overlayTag = series.indicators.includes("bollinger")
    ? `BB ${series.meta.periods.bollinger}·2σ`
    : series.indicators.includes("ema")
      ? `EMA ${series.meta.periods.emaFast}/${series.meta.periods.emaSlow}`
      : `SMA ${series.meta.periods.sma}`;
  const rewardMult = easyMode
    ? 1.7
    : Math.round((1 + (scenario.difficulty - 1) * 0.15) * 10) / 10;
  const capChip = capSizeLabel(scenario.marketCap);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
      {reviewProgress && (
        <div className="shrink-0">
          <ReviewProgress
            current={reviewProgress.current}
            total={reviewProgress.total}
          />
        </div>
      )}
      {reviewFocus && (
        <div className="shrink-0">
          <ReviewFocusBanner text={reviewFocus} />
        </div>
      )}

      {/* Signals + mult — one compact row */}
      <div className="tape-card flex shrink-0 items-center justify-between gap-2 px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--tape-accent)] shadow-[0_0_8px_var(--tape-accent)]" />
          <div className="min-w-0 truncate text-[12px] font-bold text-[var(--tape-text)]">
            <span className="tape-label mr-1.5 inline">Signals</span>
            {signals}
          </div>
        </div>
        <span
          className="tape-mono shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-[0.12em]"
          style={{
            borderColor: "color-mix(in srgb, var(--tape-accent) 55%, transparent)",
            color: "var(--tape-accent)",
          }}
        >
          {easyMode ? "EASY" : "DESK"} · {rewardMult.toFixed(1)}x
        </span>
      </div>

      {/* Ticker + chips on one line */}
      <div className="flex shrink-0 items-center gap-1.5 px-0.5">
        <CompanyLogo
          company={scenario.company}
          ticker={scenario.ticker}
          logoUrl={scenario.logoUrl}
          logoDomain={scenario.logoDomain}
          size={20}
          className="shrink-0 rounded-[6px] border border-[var(--tape-line)]"
        />
        <span className="tape-mono shrink-0 text-[12px] font-bold tracking-[0.08em] text-[var(--tape-text)]">
          {scenario.ticker}
        </span>
        <span className="min-w-0 truncate text-[10px] font-semibold text-[var(--tape-dim)]">
          {scenario.company}
        </span>
        <span className="tape-chip ml-auto !px-1.5 !py-0.5 !text-[8px]">
          {capChip}
        </span>
        <span className="tape-mono shrink-0 text-[9px] tracking-[0.08em] text-[var(--tape-faint)]">
          {overlayTag}
        </span>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-[var(--tape-line-soft)]">
        <motion.div
          ref={tape.surfaceRef}
          {...tape.surfaceProps}
          className="absolute inset-0 touch-none select-none"
        >
          <StockChart series={series} easyMode={easyMode} className="h-full w-full" />
          <TapeSwipeOverlay
            draft={tape.draft}
            dragging={tape.dragging}
            committed={tape.committed}
          />
        </motion.div>
      </div>

      <div className="shrink-0 space-y-1.5">
        <TapeWagerBar
          draft={tape.draft}
          wagerPct={tape.wagerPct}
          floorPct={tape.floorPct}
          maxPct={tape.maxPct}
        />

        <TapeTradeButtons
          draft={tape.draft}
          disabled={tape.committed}
          onPick={tape.commitSide}
        />
      </div>
    </div>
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
  roundKey,
}: {
  prompt: string;
  options: string[];
  feedback: { correct: boolean; explanation: string } | null;
  onAnswer: (index: number) => void;
  onContinue: () => void;
  reviewMode?: boolean;
  roundKey: string;
}) {
  const answered = useRef(false);
  useEffect(() => {
    answered.current = false;
  }, [roundKey]);

  useEffect(() => {
    if (feedback) answered.current = true;
  }, [feedback]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-md space-y-5 pt-6"
    >
      <div className="flex justify-center">
        <RoundCountdown
          resetKey={roundKey}
          active={!feedback}
          onExpire={() => {
            if (answered.current || feedback) return;
            answered.current = true;
            onAnswer(-1);
          }}
        />
      </div>
      <div className="text-center">
        <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wide text-[var(--blue)]">
          {reviewMode ? "Review" : "Quiz"}
        </div>
        <h2 className="text-2xl font-extrabold">{prompt}</h2>
      </div>
      <div className="space-y-2">
        {options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            disabled={!!feedback}
            onClick={() => {
              if (answered.current) return;
              answered.current = true;
              onAnswer(idx);
            }}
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

function AfkPromptModal({
  open,
  onHere,
}: {
  open: boolean;
  onHere: () => void;
}) {
  const skin = useGameStore((s) => s.profile.nekoSkin) ?? "classic";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/35 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-full max-w-md rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-lg)]"
          >
            <div className="flex flex-col items-end text-center">
              <Neko
                skin={skin}
                mood="encourage"
                size={88}
                peek
                showBubble
                bubbleText="Still there?"
                side="right"
              />
              <h2 className="mt-3 w-full text-xl font-bold text-[var(--ink)]">
                You still at the desk?
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                The clock ran out twice in a row — desk fees keep stacking if
                nobody&apos;s watching.
              </p>
            </div>
            <div className="mt-6">
              <Button size="lg" className="w-full" onClick={onHere}>
                Still here
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
