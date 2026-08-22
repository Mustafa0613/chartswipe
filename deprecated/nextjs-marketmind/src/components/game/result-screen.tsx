"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import type { NekoSkin, PredictionResult, Scenario } from "@/lib/types";
import { formatFullMoment, readTape, type MarketSeries } from "@/lib/market";
import { StockChart } from "./stock-chart";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { CompanyLogo } from "@/components/ui/company-logo";
import { SessionConfetti } from "./session-confetti";
import { useGameStore } from "@/lib/store";
import { formatPercent, cn } from "@/lib/utils";
import type { NekoMood } from "@/lib/neko-types";

const DIRECTION_LABEL: Record<PredictionResult["direction"], string> = {
  up: "Long",
  down: "Short",
  neutral: "No trade",
};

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

function AnimatedMoney({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const spring = useSpring(value, { stiffness: 120, damping: 22, mass: 0.6 });
  const display = useTransform(spring, (v) =>
    Math.round(v).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }),
  );
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{display}</motion.span>;
}

function MiniSparkline({
  values,
  positive,
}: {
  values: number[];
  positive: boolean;
}) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const w = 120;
  const h = 28;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} className="mx-auto overflow-visible" aria-hidden>
      <polyline
        points={pts}
        fill="none"
        stroke={positive ? "var(--success)" : "var(--red)"}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResultScreen({
  scenario,
  series,
  result,
  portfolioValue,
  nekoSkin,
  onContinue,
  continueLabel = "Next chart",
}: {
  scenario: Scenario;
  series: MarketSeries;
  result: PredictionResult;
  portfolioValue: number;
  nekoSkin: NekoSkin;
  onContinue: () => void;
  continueLabel?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const profile = useGameStore((s) => s.profile);
  const positive = result.actualMovePercent >= 0;
  const priorBalance = result.portfolioAfter - result.pnl;
  const hitNewHigh = result.portfolioAfter >= profile.portfolioPeak;

  const neko = useMemo((): { mood: NekoMood; bubble: string } => {
    if (hitNewHigh && result.pnl > 0) {
      return { mood: "celebrate", bubble: "New portfolio high!" };
    }
    if (result.pnl <= -400) {
      return { mood: "encourage", bubble: "Tough one — we'll bounce back." };
    }
    if (result.correct) {
      return { mood: "happy", bubble: "Nice call!" };
    }
    return { mood: "encourage", bubble: "Not quite — next chart teaches more." };
  }, [result, hitNewHigh]);

  const sparkValues = useMemo(() => {
    const trades = profile.recentResults
      .filter((r) => r.stake > 0)
      .slice(0, 8)
      .reverse();
    if (trades.length === 0) {
      return [priorBalance, portfolioValue];
    }
    let running =
      portfolioValue - trades.reduce((s, r) => s + r.pnl, 0);
    const pts = [running];
    for (const t of trades) {
      running += t.pnl;
      pts.push(running);
    }
    return pts;
  }, [profile.recentResults, portfolioValue, priorBalance]);

  const line = useMemo(() => {
    const raw = scenario.outcomeExplanation || readTape(series.before, series.meta.periods).structure;
    return (raw.split(/(?<=[.!?])\s+/)[0] ?? raw).trim();
  }, [series, scenario.outcomeExplanation]);

  const decisionMoment = formatFullMoment(
    series.before[series.before.length - 1].t,
    series.timeframe,
  );

  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => setShowBalance(true), 420);
    return () => clearTimeout(t);
  }, [revealed]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex flex-1 flex-col gap-2.5"
    >
      {revealed && result.correct && <SessionConfetti active />}

      <div className="game-card overflow-hidden p-1.5">
        <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
            {series.meta.label} replay
          </span>
          <AnimatePresence>
            {revealed && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                  positive
                    ? "bg-[var(--success-soft)] text-[var(--success)]"
                    : "bg-[var(--red-soft)] text-[var(--red)]",
                )}
              >
                {formatPercent(result.actualMovePercent)}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <StockChart
          series={series}
          height={340}
          reveal
          onRevealDone={() => setRevealed(true)}
        />
      </div>

      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="flex flex-col gap-2.5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.08,
                type: "spring",
                stiffness: 340,
                damping: 22,
              }}
              className="flex items-center gap-3 rounded-[20px] border border-[var(--border)] bg-white px-3 py-2.5 shadow-sm"
            >
              <CompanyLogo
                company={scenario.company}
                ticker={scenario.ticker}
                logoUrl={scenario.logoUrl}
                logoDomain={scenario.logoDomain}
                size={40}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-extrabold text-[var(--ink)]">
                    {scenario.company}
                  </span>
                  <span className="rounded bg-[var(--blue-soft)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--blue)]">
                    {scenario.ticker}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                  {decisionMoment}
                </div>
              </div>
            </motion.div>

            {/* Portfolio hero — PnL pop then balance */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.12, type: "spring", stiffness: 320, damping: 20 }}
              className={cn(
                "rounded-[22px] border px-4 py-3.5 text-center",
                result.pnl > 0
                  ? "border-[var(--success)]/30 bg-[var(--success-soft)]"
                  : result.pnl < 0
                    ? "border-[var(--red)]/30 bg-[var(--red-soft)]"
                    : "border-[var(--border)] bg-white",
              )}
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 16 }}
                className={cn(
                  "text-3xl font-extrabold tabular-nums",
                  result.pnl > 0
                    ? "text-[var(--success)]"
                    : result.pnl < 0
                      ? "text-[var(--red)]"
                      : "text-[var(--ink-muted)]",
                )}
              >
                {result.stake === 0 ? "Flat" : formatSigned(result.pnl)}
              </motion.div>
              <AnimatePresence>
                {showBalance && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                      Portfolio
                    </div>
                    <div
                      className={cn(
                        "text-lg font-extrabold tabular-nums",
                        result.pnl > 0
                          ? "text-[var(--success)]"
                          : result.pnl < 0
                            ? "text-[var(--red)]"
                            : "text-[var(--ink)]",
                      )}
                    >
                      <AnimatedMoney value={portfolioValue} />
                    </div>
                    <div className="mt-1.5">
                      <MiniSparkline
                        values={sparkValues}
                        positive={result.pnl >= 0}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {result.stake > 0 && (
                <div className="mt-1 text-[11px] font-semibold text-[var(--ink-soft)]">
                  Invested {formatMoney(result.stake)} ·{" "}
                  {DIRECTION_LABEL[result.direction]}
                </div>
              )}
              {result.coinsEarned > 0 && (
                <div className="mt-1 text-[11px] font-bold text-[var(--gold)]">
                  +{result.coinsEarned} Market Cash
                </div>
              )}
            </motion.div>

            <div className="flex items-center gap-2.5">
              <Neko
                skin={nekoSkin}
                mood={neko.mood}
                size={56}
                showBubble
                bubbleText={neko.bubble}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={cn(
                    "text-lg font-extrabold leading-tight",
                    result.correct
                      ? "text-[var(--success)]"
                      : "text-[var(--red)]",
                  )}
                >
                  {result.correct ? "Correct!" : "Not quite"}
                </div>
                <div className="text-[11px] font-bold text-[var(--ink-muted)]">
                  {DIRECTION_LABEL[result.direction]} · +{result.xpEarned} XP
                </div>
              </div>
            </div>

            {line && (
              <p className="text-sm font-semibold leading-snug text-[var(--ink-soft)]">
                {line}
              </p>
            )}

            <Button size="lg" className="w-full" onClick={onContinue}>
              {continueLabel}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
