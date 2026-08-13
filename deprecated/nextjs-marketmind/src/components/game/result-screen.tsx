"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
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
  const profile = useGameStore((s) => s.profile);
  const positive = result.actualMovePercent >= 0;
  const hitNewHigh = result.portfolioAfter >= profile.portfolioPeak;

  const headline = result.timedOut
    ? "Timed out"
    : result.correct
      ? "Good job!"
      : "Not quite";

  const neko = useMemo((): { mood: NekoMood; bubble: string } => {
    if (result.timedOut) {
      return { mood: "encourage", bubble: "Clock ate the fee…" };
    }
    if (hitNewHigh && result.pnl > 0) {
      return { mood: "celebrate", bubble: "New portfolio high!" };
    }
    if (result.pnl <= -400) {
      return { mood: "encourage", bubble: "We'll bounce back." };
    }
    if (result.correct) {
      return { mood: "happy", bubble: "Nice call!" };
    }
    return { mood: "encourage", bubble: "Next chart teaches more." };
  }, [result, hitNewHigh]);

  const line = useMemo(() => {
    const raw =
      scenario.outcomeExplanation ||
      readTape(series.before, series.meta.periods).structure;
    return (raw.split(/(?<=[.!?])\s+/)[0] ?? raw).trim();
  }, [series, scenario.outcomeExplanation]);

  const decisionMoment = formatFullMoment(
    series.before[series.before.length - 1].t,
    series.timeframe,
  );

  return (
    <div className="relative grid h-full min-h-0 w-full flex-1 grid-rows-2 gap-2 overflow-hidden">
      {revealed && result.correct && <SessionConfetti active />}

      {/* Top half — chart */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--tape-line-soft)] bg-[var(--tape-panel)]">
        <div className="flex shrink-0 items-center justify-between px-2.5 py-1">
          <span className="tape-label">{series.meta.label} replay</span>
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
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div className="absolute inset-0">
            <StockChart
              series={series}
              reveal
              onRevealDone={() => setRevealed(true)}
              className="h-full w-full"
            />
          </div>
        </div>
      </div>

      {/* Bottom half — identity, verdict, continue */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--tape-line-soft)] bg-[var(--tape-panel)] px-3 py-3">
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden">
          <div className="flex shrink-0 items-start gap-2.5">
            <CompanyLogo
              company={scenario.company}
              ticker={scenario.ticker}
              logoUrl={scenario.logoUrl}
              logoDomain={scenario.logoDomain}
              size={44}
              className="shrink-0 rounded-[10px] border border-[var(--tape-line)]"
            />
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-1.5">
                <span className="tape-mono text-[16px] font-bold tracking-[0.08em] text-[var(--tape-text)]">
                  {scenario.ticker}
                </span>
                <span className="truncate text-[14px] font-semibold text-[var(--tape-dim)]">
                  {scenario.company}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-[var(--tape-faint)]">
                {decisionMoment}
              </div>
            </div>
            <Neko
              skin={nekoSkin}
              mood={revealed ? neko.mood : "think"}
              size={56}
              side="right"
              className="shrink-0"
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              {!revealed ? (
                <motion.p
                  key="waiting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-sm font-semibold text-[var(--tape-dim)]"
                >
                  Revealing the move…
                </motion.p>
              ) : (
                <motion.div
                  key="settled"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "text-[1.75rem] font-extrabold leading-none tracking-tight",
                          result.correct
                            ? "text-[var(--success)]"
                            : "text-[var(--red)]",
                        )}
                      >
                        {headline}
                      </div>
                      <div className="mt-1.5 text-[12px] font-bold text-[var(--tape-dim)]">
                        {result.timedOut
                          ? `Desk fee · +${result.xpEarned} XP`
                          : `${DIRECTION_LABEL[result.direction]} · +${result.xpEarned} XP`}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div
                        className={cn(
                          "text-[1.4rem] font-extrabold tabular-nums leading-none",
                          result.pnl > 0
                            ? "text-[var(--success)]"
                            : result.pnl < 0
                              ? "text-[var(--red)]"
                              : "text-[var(--tape-dim)]",
                        )}
                      >
                        {result.stake === 0 ? "Flat" : formatSigned(result.pnl)}
                      </div>
                      <div className="mt-1.5 text-[11px] font-semibold text-[var(--tape-dim)]">
                        Bank{" "}
                        <AnimatedMoney
                          value={portfolioValue}
                          className="font-bold text-[var(--tape-text)]"
                        />
                      </div>
                    </div>
                  </div>

                  {line && (
                    <p className="line-clamp-3 text-[13px] font-semibold leading-snug text-[var(--tape-dim)]">
                      {line}
                    </p>
                  )}
                  <p className="truncate text-[12px] font-semibold text-[var(--tape-faint)]">
                    {neko.bubble}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            size="lg"
            className="w-full shrink-0"
            onClick={onContinue}
            disabled={!revealed}
          >
            {continueLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
