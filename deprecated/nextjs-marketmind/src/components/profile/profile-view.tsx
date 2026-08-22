"use client";

import { useGameStore } from "@/lib/store";
import { TopStats } from "@/components/layout/top-stats";
import { Surface } from "@/components/ui/surface";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import Link from "next/link";
import {
  skillPct,
  SKILL_META,
  RANK_THRESHOLDS,
  xpProgressInLevel,
} from "@/lib/constants";
import { accuracyPct } from "@/lib/utils";
import { RotateCcw } from "lucide-react";

export function ProfileView() {
  const profile = useGameStore((s) => s.profile);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const xp = xpProgressInLevel(profile.xp);
  const accuracy = accuracyPct(
    profile.correctPredictions,
    profile.totalPredictions,
  );
  const nextRank = RANK_THRESHOLDS.find((r) => r.xp > profile.xp);

  return (
    <Stagger className="mx-auto max-w-lg space-y-5 px-4 py-6 pb-28">
      <FadeUpItem>
        <header className="text-center">
          <Neko
            skin={
              (profile.nekoSkin as string) === "purple"
                ? "classic"
                : profile.nekoSkin ?? "classic"
            }
            mood="wave"
            size={100}
            peek
            showBubble
            bubbleText={profile.rank.replace(" Investor", "")}
          />
          <h1 className="mt-2 text-3xl font-bold">{profile.displayName}</h1>
          <Link href="/settings">
            <Button variant="secondary" size="sm" className="mt-3">
              Settings
            </Button>
          </Link>
        </header>
      </FadeUpItem>

      <FadeUpItem>
        <TopStats />
      </FadeUpItem>

      <FadeUpItem>
        <section className="grid grid-cols-3 gap-2">
          <Surface className="p-3 text-center">
            <div className="font-pixel text-[8px] text-[var(--ink-muted)]">
              ACCURACY
            </div>
            <div className="font-pixel text-lg text-[var(--blue-deep)]">
              {accuracy}%
            </div>
          </Surface>
          <Surface className="p-3 text-center">
            <div className="font-pixel text-[8px] text-[var(--ink-muted)]">
              CALLS
            </div>
            <div className="font-pixel text-lg text-[var(--blue-deep)]">
              {profile.totalPredictions}
            </div>
          </Surface>
          <Surface className="p-3 text-center">
            <div className="font-pixel text-[8px] text-[var(--ink-muted)]">
              STREAK
            </div>
            <div className="font-pixel text-lg text-[var(--danger-deep)]">
              {profile.longestStreak}
            </div>
          </Surface>
        </section>
      </FadeUpItem>

      <FadeUpItem>
        <Surface tone="blue" className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              Level {profile.level}
            </h2>
            <span className="font-pixel text-[8px] text-[var(--ink-muted)]">
              {xp.current}/{xp.needed}
            </span>
          </div>
          <ProgressBar value={xp.pct} height="h-3" />
          {nextRank && (
            <p className="mt-2 text-xs font-semibold text-[var(--ink-muted)]">
              Next: {nextRank.rank}
            </p>
          )}
        </Surface>
      </FadeUpItem>

      <FadeUpItem>
        <Surface className="p-5">
          <h2 className="mb-3 font-display text-lg font-bold">Skills</h2>
          <div className="space-y-3">
            {profile.skills.map((skill) => (
              <div key={skill.id}>
                <div className="mb-1 flex justify-between text-sm font-bold">
                  <span>{skill.label}</span>
                  <span className="font-pixel text-[8px] text-[var(--ink-muted)]">
                    {skillPct(skill)}%
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[var(--gray)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${skillPct(skill)}%`,
                      background: SKILL_META[skill.id].color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Surface>
      </FadeUpItem>

      <FadeUpItem>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (confirm("Reset all progress?")) {
              resetProgress();
              window.location.href = "/onboarding";
            }
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </FadeUpItem>
    </Stagger>
  );
}
