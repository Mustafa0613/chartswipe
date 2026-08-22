"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  ChevronRight,
  Crown,
  Target,
  Trophy,
} from "lucide-react";
import { useGameStore } from "@/lib/store";
import { PORTFOLIO_START } from "@/lib/constants";
import {
  daysRemainingInMonth,
  formatMonthLabel,
  monthlyGoalGap,
} from "@/lib/monthly-portfolio";
import { TopStats } from "@/components/layout/top-stats";
import { BottomNav } from "@/components/layout/nav";
import { Surface } from "@/components/ui/surface";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { cn } from "@/lib/utils";

function money(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function signed(n: number) {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${money(Math.abs(n))}`;
}

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

export function PortfolioView() {
  const profile = useGameStore((s) => s.profile);
  const daysLeft = daysRemainingInMonth();
  const goal = monthlyGoalGap(profile);
  const lastMonth = profile.monthlyHistory?.[0] ?? null;
  const pb = profile.personalBests?.highestPortfolio ?? PORTFOLIO_START;
  const monthPnl = profile.portfolioValue - PORTFOLIO_START;
  const winRate =
    profile.portfolioTrades === 0
      ? 0
      : Math.round(
          ((profile.monthlyCorrect ?? 0) / profile.portfolioTrades) * 100,
        );

  const stats = useMemo(() => {
    const trades = profile.recentResults.filter((r) => r.stake > 0);
    const chronological = [...trades].reverse();
    let running =
      profile.portfolioValue - chronological.reduce((s, r) => s + r.pnl, 0);
    const points: { t: string; v: number }[] = [
      { t: "start", v: Math.max(PORTFOLIO_START * 0.5, running) },
    ];
    for (const r of chronological) {
      running += r.pnl;
      points.push({ t: r.timestamp, v: running });
    }
    if (points.length === 1) {
      points.push({ t: "now", v: profile.portfolioValue });
    }
    return { points, recent: trades.slice(0, 10) };
  }, [profile]);

  return (
    <>
      <div className="mx-auto max-w-lg px-4 pb-28 pt-4 md:max-w-2xl md:px-6">
        <TopStats />
        <Stagger className="mt-5 space-y-4">
          <FadeUpItem>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-[var(--blue)]" />
                <h1 className="text-2xl font-extrabold">Monthly Portfolio</h1>
              </div>
              <Link
                href="/portfolio/history"
                className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[var(--blue)]"
              >
                History
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </FadeUpItem>

          <FadeUpItem>
            <Surface className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                    {formatMonthLabel(profile.monthlyMonthKey)} · Balance
                  </div>
                  <div className="mt-1 text-3xl font-extrabold tabular-nums text-[var(--ink)]">
                    {money(profile.portfolioValue)}
                  </div>
                  <div
                    className={cn(
                      "mt-1 text-sm font-extrabold tabular-nums",
                      monthPnl >= 0
                        ? "text-[var(--success)]"
                        : "text-[var(--red)]",
                    )}
                  >
                    {signed(monthPnl)} this month
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-center">
                  <Calendar className="mx-auto h-4 w-4 text-[var(--blue)]" />
                  <div className="mt-1 text-lg font-extrabold tabular-nums">
                    {daysLeft}
                  </div>
                  <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                    days left
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm font-bold text-[var(--ink-soft)]">
                {goal.label}
              </p>

              <EquityChart points={stats.points} />
            </Surface>
          </FadeUpItem>

          <FadeUpItem>
            <div className="grid grid-cols-3 gap-2">
              <MiniStat
                icon={Trophy}
                label="Last month"
                value={lastMonth ? money(lastMonth.finalPortfolio) : "—"}
              />
              <MiniStat
                icon={Crown}
                label="Personal best"
                value={money(pb)}
              />
              <MiniStat
                icon={Target}
                label="Win rate"
                value={`${winRate}%`}
              />
            </div>
          </FadeUpItem>

          <FadeUpItem>
            <div className="grid grid-cols-2 gap-2">
              <MiniStat
                label="Trades"
                value={String(profile.portfolioTrades)}
              />
              <MiniStat
                label="Best trade"
                value={signed(profile.largestWin)}
                tone={profile.largestWin >= 0 ? "up" : undefined}
              />
              <MiniStat
                label="Worst trade"
                value={signed(profile.largestLoss)}
                tone={profile.largestLoss < 0 ? "down" : undefined}
              />
              <MiniStat
                label="Win streak"
                value={String(profile.monthlyBestWinStreak ?? 0)}
              />
            </div>
          </FadeUpItem>

          {lastMonth && (
            <FadeUpItem>
              <Surface tone="blue" className="p-4">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                  Last finish · vs your months
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-extrabold">
                    {formatMonthLabel(lastMonth.monthKey)}
                  </span>
                  <span className="text-lg font-extrabold tabular-nums">
                    {money(lastMonth.finalPortfolio)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[var(--ink-soft)]">
                  {lastMonth.rankLabel} · {lastMonth.winRate}% win rate
                </p>
              </Surface>
            </FadeUpItem>
          )}

          <FadeUpItem>
            <Surface className="p-5">
              <h2 className="mb-3 text-lg font-extrabold">Recent</h2>
              {stats.recent.length === 0 ? (
                <p className="text-sm font-semibold text-[var(--ink-muted)]">
                  No trades yet this month.
                </p>
              ) : (
                <ul className="space-y-2">
                  {stats.recent.map((r) => (
                    <li
                      key={`${r.scenarioId}-${r.timestamp}`}
                      className="flex items-center gap-2 rounded-[16px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5"
                    >
                      {r.pnl >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--success)]" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 shrink-0 text-[var(--red)]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-extrabold text-[var(--ink)]">
                          {r.direction === "up"
                            ? "Long"
                            : r.direction === "down"
                              ? "Short"
                              : "Flat"}{" "}
                          · {money(r.stake)}
                        </div>
                        <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                          {dayKey(r.timestamp)} · {r.confidence}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "text-sm font-extrabold tabular-nums",
                          r.pnl >= 0
                            ? "text-[var(--success)]"
                            : "text-[var(--red)]",
                        )}
                      >
                        {signed(r.pnl)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Surface>
          </FadeUpItem>

          <FadeUpItem>
            <p className="px-1 text-center text-[11px] font-semibold text-[var(--ink-muted)]">
              Fresh $10k every month · practice only.
            </p>
          </FadeUpItem>
        </Stagger>
      </div>
      <BottomNav />
    </>
  );
}

function MiniStat({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
  icon?: typeof Calendar;
}) {
  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-white px-3 py-3 shadow-sm">
      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 text-sm font-extrabold tabular-nums",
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

function EquityChart({ points }: { points: { t: string; v: number }[] }) {
  const w = 320;
  const h = 96;
  const vals = points.map((p) => p.v);
  const min = Math.min(...vals) * 0.995;
  const max = Math.max(...vals) * 1.005;
  const span = Math.max(1, max - min);
  const coords = points.map((p, i) => {
    const x = (i / Math.max(1, points.length - 1)) * (w - 8) + 4;
    const y = h - 6 - ((p.v - min) / span) * (h - 14);
    return `${x},${y}`;
  });
  const up = points[points.length - 1].v >= points[0].v;
  const color = up ? "var(--success)" : "var(--red)";

  return (
    <motion.svg
      viewBox={`0 0 ${w} ${h}`}
      className="mt-4 h-24 w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(" ")}
      />
    </motion.svg>
  );
}
