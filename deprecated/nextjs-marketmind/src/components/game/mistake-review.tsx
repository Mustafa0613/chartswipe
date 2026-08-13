"use client";

import { motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { Neko } from "@/components/neko/neko";
import { Button } from "@/components/ui/button";
import { SessionConfetti } from "./session-confetti";
import { StockChart } from "./stock-chart";
import { cn } from "@/lib/utils";
import type { NekoSkin } from "@/lib/types";
import type { MarketSeries } from "@/lib/market";

export function MistakeReviewIntro({
  mistakeCount,
  nekoSkin,
  onStart,
}: {
  mistakeCount: number;
  nekoSkin: NekoSkin;
  onStart: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="mx-auto flex min-h-[70dvh] max-w-lg flex-col justify-center px-1"
    >
      <div className="game-card p-7 text-center">
        <div className="flex justify-end">
          <Neko
            skin={nekoSkin}
            mood="encourage"
            size={92}
            showBubble
            bubbleText={`${mistakeCount} charts to review`}
            side="right"
          />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-[var(--ink)]">
          Review Mistakes
        </h1>
        <Button size="lg" className="mt-6 w-full" onClick={onStart}>
          Start
        </Button>
      </div>
    </motion.div>
  );
}

export function ReviewFocusBanner({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-full border border-[var(--gold)]/35 bg-[var(--gold-soft)] px-3.5 py-2 text-center text-sm font-semibold text-[var(--ink)]"
    >
      {text}
    </motion.div>
  );
}

export function ReviewProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div className="flex items-center justify-center text-xs font-bold text-[var(--ink-muted)]">
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">
        <RotateCcw className="h-3 w-3" />
        {current + 1}/{total}
      </span>
    </div>
  );
}

export function ReviewCorrectCard({
  xpEarned,
  nekoSkin,
  onContinue,
}: {
  xpEarned: number;
  nekoSkin: NekoSkin;
  onContinue: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative mx-auto max-w-lg overflow-hidden"
    >
      <SessionConfetti active />
      <div className="game-card relative z-10 p-7 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 480, damping: 16 }}
          className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success)] text-white"
        >
          <Check className="h-7 w-7" strokeWidth={3} />
        </motion.div>
        <div className="flex justify-end">
          <Neko
            skin={nekoSkin}
            mood="happy"
            size={88}
            showBubble
            bubbleText="Got it!"
            side="right"
          />
        </div>
        <p className="mt-2 text-sm font-semibold text-[var(--ink-soft)]">
          +{xpEarned} XP
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={onContinue}>
          Next
        </Button>
      </div>
    </motion.div>
  );
}

export function ReviewExplainCard({
  explanation,
  nekoSkin,
  onContinue,
  series,
}: {
  explanation: string;
  nekoSkin: NekoSkin;
  onContinue: () => void;
  series?: MarketSeries;
}) {
  const short = explanation.split(/(?<=[.!?])\s+/)[0] || explanation;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-lg space-y-4"
    >
      <div className="game-card p-6">
        <div className="mb-3 flex justify-end">
          <Neko
            skin={nekoSkin}
            mood="encourage"
            size={80}
            showBubble
            bubbleText="Here's why."
            side="right"
          />
        </div>
        <p className="text-center text-sm font-medium leading-snug text-[var(--ink-soft)]">
          {short}
        </p>
        {series && (
          <div className="mt-4 overflow-hidden rounded-[18px] border border-[var(--border)] bg-white p-2">
            <StockChart series={series} height={240} reveal />
          </div>
        )}
        <Button size="lg" className="mt-5 w-full" onClick={onContinue}>
          Next
        </Button>
      </div>
    </motion.div>
  );
}

export function ReviewCompleteCard({
  originalCorrect,
  originalTotal,
  reviewCorrect,
  reviewTotal,
  totalXp,
  coinsBonus,
  streak,
  sessionPnl = 0,
  portfolioValue,
  nekoSkin,
  onHub,
  onEndless,
  showEndless,
}: {
  originalCorrect: number;
  originalTotal: number;
  reviewCorrect: number;
  reviewTotal: number;
  totalXp: number;
  reviewXp: number;
  coinsBonus: number;
  streak: number;
  sessionPnl?: number;
  portfolioValue?: number;
  nekoSkin: NekoSkin;
  onHub: () => void;
  onEndless?: () => void;
  showEndless?: boolean;
}) {
  const origPct =
    originalTotal > 0
      ? Math.round((originalCorrect / originalTotal) * 100)
      : 0;
  const pnlLabel =
    sessionPnl > 0
      ? `+$${Math.abs(sessionPnl).toLocaleString()}`
      : sessionPnl < 0
        ? `−$${Math.abs(sessionPnl).toLocaleString()}`
        : "$0";

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col justify-center overflow-hidden px-5 py-10">
      <SessionConfetti active />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="game-card relative z-10 p-7 text-center"
      >
        <div className="flex justify-end">
          <Neko
            skin={nekoSkin}
            mood="celebrate"
            size={96}
            showBubble
            bubbleText="Session complete!"
            side="right"
          />
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-[var(--ink)]">
          Lesson Complete
        </h1>

        <div className="mt-5 grid grid-cols-2 gap-2 text-left">
          <Stat label="Accuracy" value={`${origPct}%`} />
          <Stat label="P&L" value={pnlLabel} />
          <Stat
            label="Portfolio"
            value={
              portfolioValue != null
                ? `$${portfolioValue.toLocaleString()}`
                : "—"
            }
          />
          <Stat label="XP" value={`+${totalXp}`} />
        </div>

        {(reviewTotal > 0 || coinsBonus > 0 || streak > 0) && (
          <p className="mt-3 text-xs font-semibold text-[var(--ink-muted)]">
            Review {reviewCorrect}/{reviewTotal}
            {coinsBonus > 0 ? ` · +${coinsBonus} cash` : ""}
            {streak > 0 ? ` · ${streak}d streak` : ""}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3">
          <Button size="lg" className="w-full" onClick={onHub}>
            Home
          </Button>
          {showEndless && onEndless && (
            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={onEndless}
            >
              Endless practice
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5",
      )}
    >
      <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </div>
      <div className="mt-0.5 text-sm font-extrabold text-[var(--ink)]">
        {value}
      </div>
    </div>
  );
}
