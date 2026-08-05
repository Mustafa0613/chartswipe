"use client";

import { Flame, Coins, Zap, Briefcase } from "lucide-react";
import Link from "next/link";
import { useGameStore } from "@/lib/store";
import { EXPERIENCE_LABEL, MARKET_CASH_LABEL, xpProgressInLevel } from "@/lib/constants";
import { ProgressBar } from "@/components/ui/progress-bar";

export function TopStats() {
  const profile = useGameStore((s) => s.profile);
  const xp = xpProgressInLevel(profile.xp);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm">
        <Flame className="h-4 w-4 text-[var(--red)]" />
        <span className="tabular-nums">{profile.streak}</span>
      </div>
      <div
        className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm"
        title={MARKET_CASH_LABEL}
      >
        <Coins className="h-4 w-4 text-[var(--gold)]" />
        <span className="tabular-nums">{profile.coins.toLocaleString()}</span>
      </div>
      <Link
        href="/portfolio"
        className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm transition active:scale-95"
        title="Monthly portfolio"
      >
        <Briefcase className="h-4 w-4 text-[var(--blue)]" />
        <span className="tabular-nums">
          $
          {Math.round(profile.portfolioValue).toLocaleString()}
        </span>
      </Link>
      <div className="min-w-[130px] flex-1">
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[var(--ink-soft)]">
          <span className="inline-flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-[var(--blue)]" />
            Lvl {profile.level}
          </span>
          <span className="tabular-nums text-[var(--ink-muted)]">
            {xp.current}/{xp.needed} {EXPERIENCE_LABEL}
          </span>
        </div>
        <ProgressBar value={xp.pct} height="h-2.5" />
      </div>
    </div>
  );
}
