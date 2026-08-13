"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Crown,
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

export function PortfolioHistoryView() {
  const profile = useGameStore((s) => s.profile);
  const daysLeft = daysRemainingInMonth();
  const goal = monthlyGoalGap(profile);
  const history = profile.monthlyHistory ?? [];
  const winRate =
    profile.portfolioTrades === 0
      ? 0
      : Math.round(
          ((profile.monthlyCorrect ?? 0) / profile.portfolioTrades) * 100,
        );
  const pb = profile.personalBests;

  return (
    <>
      <div className="mx-auto max-w-lg px-4 pb-28 pt-4 md:max-w-2xl md:px-6">
        <TopStats />
        <Stagger className="mt-5 space-y-4">
          <FadeUpItem>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1 text-sm font-extrabold text-[var(--blue)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Portfolio
            </Link>
            <h1 className="mt-2 text-2xl font-extrabold">Month History</h1>
            <p className="mt-1 text-sm font-semibold text-[var(--ink-muted)]">
              Beat last month. Chase your best.
            </p>
          </FadeUpItem>

          <FadeUpItem>
            <Surface className="border-2 border-[var(--blue)] p-5">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[var(--blue)]">
                <Calendar className="h-3.5 w-3.5" />
                This month
              </div>
              <div className="mt-2 flex items-end justify-between gap-3">
                <div>
                  <div className="text-3xl font-extrabold tabular-nums">
                    {money(profile.portfolioValue)}
                  </div>
                  <p className="mt-1 text-xs font-bold text-[var(--ink-soft)]">
                    {winRate}% win · {profile.portfolioTrades} trades
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold tabular-nums">
                    {daysLeft}
                  </div>
                  <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                    days left
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                {goal.label}
              </p>
            </Surface>
          </FadeUpItem>

          {pb && (
            <FadeUpItem>
              <div className="grid grid-cols-2 gap-2">
                <BestChip
                  icon={Crown}
                  label="Best month"
                  value={money(pb.highestPortfolio)}
                />
                <BestChip
                  icon={Trophy}
                  label="Best trade"
                  value={money(pb.highestSingleTrade)}
                />
              </div>
            </FadeUpItem>
          )}

          <FadeUpItem>
            <h2 className="text-lg font-extrabold">Past months</h2>
          </FadeUpItem>

          {history.length === 0 ? (
            <FadeUpItem>
              <Surface className="p-5">
                <p className="text-sm font-semibold text-[var(--ink-muted)]">
                  Finish your first month to start the archive.
                </p>
              </Surface>
            </FadeUpItem>
          ) : (
            history.map((entry) => {
              const profit = entry.finalPortfolio - PORTFOLIO_START;
              return (
                <FadeUpItem key={entry.monthKey}>
                  <Surface className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-base font-extrabold">
                          {formatMonthLabel(entry.monthKey)}
                        </div>
                        <p className="mt-0.5 text-xs font-bold text-[var(--ink-muted)]">
                          {entry.rankLabel}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-extrabold tabular-nums">
                          {money(entry.finalPortfolio)}
                        </div>
                        <div
                          className={cn(
                            "text-xs font-extrabold tabular-nums",
                            profit >= 0
                              ? "text-[var(--success)]"
                              : "text-[var(--red)]",
                          )}
                        >
                          {profit >= 0 ? "+" : "−"}
                          {money(Math.abs(profit))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold text-[var(--ink-muted)]">
                      <span>{entry.winRate}% win</span>
                      <span>·</span>
                      <span>{entry.trades} trades</span>
                      {entry.marketCashAwarded > 0 && (
                        <>
                          <span>·</span>
                          <span>+{entry.marketCashAwarded} cash</span>
                        </>
                      )}
                      {entry.cosmeticAwarded && (
                        <>
                          <span>·</span>
                          <span className="text-[var(--gold)]">Champ frame</span>
                        </>
                      )}
                    </div>
                  </Surface>
                </FadeUpItem>
              );
            })
          )}
        </Stagger>
      </div>
      <BottomNav />
    </>
  );
}

function BestChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Crown;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-white px-3 py-3 shadow-sm">
      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="mt-0.5 text-sm font-extrabold tabular-nums">{value}</div>
    </div>
  );
}
