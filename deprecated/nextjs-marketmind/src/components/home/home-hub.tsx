"use client";

import Link from "next/link";
import { useGameStore } from "@/lib/store";
import { TopStats } from "@/components/layout/top-stats";
import { Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Neko } from "@/components/neko/neko";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { DAILY_TIME_OPTIONS, PORTFOLIO_START, skillPct } from "@/lib/constants";
import {
  daysRemainingInMonth,
  monthlyGoalGap,
} from "@/lib/monthly-portfolio";
import { todayKey } from "@/lib/utils";
import {
  Briefcase,
  ChevronRight,
  Crown,
  Flame,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ACADEMY_PATH } from "@/lib/lessons";

function money(n: number) {
  return `$${Math.round(n).toLocaleString()}`;
}

export function HomeHub() {
  const profile = useGameStore((s) => s.profile);
  const dailyDone = profile.dailyCompletedDate === todayKey();
  const minutes = profile.onboarding?.dailyMinutes ?? 5;
  const challenges =
    DAILY_TIME_OPTIONS.find((o) => o.value === minutes)?.challenges ?? 8;

  const totalLessons = ACADEMY_PATH.reduce((n, u) => n + u.lessons.length, 0);
  const doneLessons = profile.completedLessons?.length ?? 0;
  const pathPct = Math.round((doneLessons / Math.max(1, totalLessons)) * 100);
  const topSkill = [...profile.skills].sort((a, b) => b.xp - a.xp)[0];

  const daysLeft = daysRemainingInMonth();
  const lastMonth = profile.monthlyHistory?.[0]?.finalPortfolio ?? null;
  const personalBest =
    profile.personalBests?.highestPortfolio ?? PORTFOLIO_START;
  const goal = monthlyGoalGap(profile);

  return (
    <Stagger className="mx-auto max-w-lg space-y-5 px-4 py-6 pb-28">
      <FadeUpItem>
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[var(--blue)]">MarketMind</p>
            <h1 className="mt-1 text-2xl font-bold leading-tight text-[var(--ink)]">
              Hi, {profile.displayName}!
            </h1>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-white px-3 py-2 text-right shadow-sm">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
              Rank
            </div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {profile.rank.replace(" Investor", "")}
            </div>
          </div>
        </header>
      </FadeUpItem>

      <FadeUpItem>
        <TopStats />
      </FadeUpItem>

      <FadeUpItem>
        <Link href="/portfolio" className="block">
          <section className="relative overflow-hidden rounded-[24px] border-2 border-[var(--blue)] bg-white p-5 shadow-sm transition active:scale-[0.99]">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--blue)]/30 blur-2xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-[var(--blue-deep)]">
                  <Briefcase className="h-3 w-3" />
                  Monthly Portfolio
                </div>
                <div className="font-display text-3xl font-extrabold tabular-nums text-[var(--ink)]">
                  {money(profile.portfolioValue)}
                </div>
                <p className="mt-1 text-xs font-bold text-[var(--ink-soft)]">
                  {goal.label}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-center">
                <div className="text-xl font-extrabold tabular-nums">
                  {daysLeft}
                </div>
                <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                  days left
                </div>
              </div>
            </div>
            <div className="relative mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                  <Trophy className="h-3 w-3" />
                  Last month
                </div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {lastMonth != null ? money(lastMonth) : "—"}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                  <Crown className="h-3 w-3" />
                  Personal best
                </div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {money(personalBest)}
                </div>
              </div>
            </div>
            <p className="relative mt-3 text-[11px] font-extrabold text-[var(--blue)]">
              Open portfolio →
            </p>
          </section>
        </Link>
      </FadeUpItem>

      <FadeUpItem>
        <section className="game-card relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -left-6 -top-6 h-28 w-28 rounded-full bg-[var(--blue)]/50 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[var(--blue-deep)]">
                <Flame className="h-3 w-3 text-[var(--danger-deep)]" />
                TODAY&apos;S GOAL
              </div>
              <h2 className="font-display text-xl font-extrabold">
                Daily Lesson
              </h2>
              <p className="mt-1 text-xs font-semibold text-[var(--ink-soft)]">
                {minutes} min · ~{challenges} charts
              </p>
              <div className="mt-3">
                <ProgressBar value={dailyDone ? 100 : 15} height="h-3" />
                <p className="mt-1 font-pixel text-[7px] text-[var(--ink-muted)]">
                  {dailyDone ? "COMPLETE" : "NOT STARTED"}
                </p>
              </div>
            </div>
            <Neko
              skin={
                (profile.nekoSkin as string) === "purple"
                  ? "classic"
                  : profile.nekoSkin ?? "classic"
              }
              mood={dailyDone ? "streak" : "wave"}
              size={108}
              peek
              showBubble
              bubbleText={
                dailyDone
                  ? "Streak safe! Wanna practice more?"
                  : "Ready to learn today?"
              }
              className="mt-4 shrink-0"
            />
          </div>

          <div className="mt-4">
            {dailyDone ? (
              <Link href="/practice">
                <Button variant="secondary" size="lg" className="w-full">
                  Practice more
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/play/daily">
                <Button size="lg" className="w-full streak-glow">
                  Start lesson
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </section>
      </FadeUpItem>

      <FadeUpItem>
        <div className="grid grid-cols-3 gap-2">
          <StatChip label="Streak" value={`${profile.streak}`} tone="warm" />
          <StatChip label="XP" value={`${profile.xp}`} tone="blue" />
          <StatChip label="Path" value={`${pathPct}%`} tone="gold" />
        </div>
      </FadeUpItem>

      <FadeUpItem>
        <Surface tone="blue" className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Learn path</h3>
            <Link
              href="/learn"
              className="text-xs font-extrabold text-[var(--blue-deep)]"
            >
              Open path →
            </Link>
          </div>
          <p className="text-sm text-[var(--ink-soft)]">
            {doneLessons}/{totalLessons} lessons cleared. Keep going!
          </p>
          <div className="mt-3">
            <ProgressBar value={pathPct} height="h-2.5" />
          </div>
        </Surface>
      </FadeUpItem>

      <FadeUpItem>
        <Surface className="p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--blue-deep)]" />
            <h3 className="font-display text-base font-bold">Skill spotlight</h3>
          </div>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            {topSkill
              ? `You're growing fastest in ${topSkill.label} (${skillPct(topSkill)}%).`
              : "Play a round and track your skills!"}
          </p>
          <Link
            href="/settings"
            className="mt-3 inline-block text-sm font-bold text-[var(--blue)]"
          >
            Settings →
          </Link>
        </Surface>
      </FadeUpItem>
    </Stagger>
  );
}

function StatChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "warm" | "blue" | "gold";
}) {
  const bg =
    tone === "warm"
      ? "bg-[var(--red-soft)] border-[var(--red)]/40"
      : tone === "blue"
        ? "bg-[var(--blue-soft)] border-[var(--blue)]"
        : "bg-[#fff6e0] border-[var(--gold)]";
  return (
    <div className={`rounded-3xl border-2 ${bg} px-2 py-3 text-center`}>
      <div className="font-pixel text-[10px] text-[var(--ink)]">{value}</div>
      <div className="text-[10px] font-bold text-[var(--ink-muted)]">{label}</div>
    </div>
  );
}
