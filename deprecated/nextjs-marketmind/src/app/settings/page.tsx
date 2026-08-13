"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Moon, Sun, Monitor } from "lucide-react";
import { useGameStore } from "@/lib/store";
import { BottomNav } from "@/components/layout/nav";
import { Neko } from "@/components/neko/neko";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";
import { DAILY_TIME_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/constants";
import type { DailyGoalMinutes, ExperienceLevel, ThemeMode } from "@/lib/types";
import { THEME_MODE_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Free edition: name, daily time, experience, light/dark — no shops/cash. */
export default function SettingsPage() {
  const router = useRouter();
  const hydrated = useGameStore((s) => s.hydrated);
  const profile = useGameStore((s) => s.profile);
  const updateProfile = useGameStore((s) => s.updateProfile);
  const setThemeMode = useGameStore((s) => s.setThemeMode);

  const [name, setName] = useState(profile.displayName);
  const [minutes, setMinutes] = useState<DailyGoalMinutes>(
    profile.onboarding?.dailyMinutes ?? 5,
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    profile.onboarding?.experience ?? "beginner",
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (hydrated && !profile.onboarded) router.replace("/onboarding");
  }, [hydrated, profile.onboarded, router]);

  useEffect(() => {
    setName(profile.displayName);
    setMinutes(profile.onboarding?.dailyMinutes ?? 5);
    setExperience(profile.onboarding?.experience ?? "beginner");
  }, [profile.displayName, profile.onboarding]);

  if (!hydrated || !profile.onboarded) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm font-semibold text-[var(--ink-soft)]">
        Loading…
      </div>
    );
  }

  function save() {
    updateProfile({
      displayName: name.trim() || "Investor",
      onboarding: {
        dailyMinutes: minutes,
        experience,
        goals: profile.onboarding?.goals ?? ["company-analysis"],
        interests: profile.onboarding?.interests ?? ["beginner-mix"],
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  const skin =
    (profile.nekoSkin as string) === "purple" ? "classic" : profile.nekoSkin;
  const themeMode = (profile.themeMode ?? "system") as ThemeMode;

  return (
    <>
      <Stagger className="mx-auto max-w-lg space-y-5 px-4 py-6 pb-28">
        <FadeUpItem>
          <header className="flex items-center gap-3">
            <Link href="/profile">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Settings</h1>
          </header>
        </FadeUpItem>

        <FadeUpItem>
          <div className="flex justify-center">
            <Neko
              skin={skin ?? "classic"}
              mood="wave"
              size={110}
              peek
              showBubble
              bubbleText="Settings"
              side="right"
            />
          </div>
        </FadeUpItem>

        <FadeUpItem>
          <Surface className="space-y-4 p-5">
            <h2 className="text-lg font-bold">Profile</h2>
            <label className="block text-sm font-semibold text-[var(--ink-soft)]">
              Display name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-base font-semibold text-[var(--ink)] outline-none focus:border-[var(--blue)] focus:ring-4 focus:ring-[var(--blue)]/15"
              />
            </label>

            <div>
              <div className="mb-2 text-sm font-semibold text-[var(--ink-soft)]">
                Daily learning time
              </div>
              <div className="flex flex-wrap gap-2">
                {DAILY_TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMinutes(opt.value)}
                    className={cn(
                      "rounded-full border px-3 py-2 text-sm font-bold transition active:scale-95",
                      minutes === opt.value
                        ? "border-[var(--blue)] bg-[var(--blue-soft)] text-[var(--blue)]"
                        : "border-[var(--border)] bg-white text-[var(--ink-soft)]",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-sm font-semibold text-[var(--ink-soft)]">
                Experience level
              </div>
              <div className="space-y-2">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setExperience(opt.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.99]",
                      experience === opt.value
                        ? "border-[var(--blue)] bg-[var(--blue-soft)]"
                        : "border-[var(--border)] bg-white",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <Button size="lg" className="w-full" onClick={save}>
              {saved ? "Saved!" : "Save profile"}
            </Button>
          </Surface>
        </FadeUpItem>

        <FadeUpItem>
          <Surface className="space-y-4 p-5">
            <h2 className="text-lg font-bold">Appearance</h2>
            <div>
              <div className="mb-2 text-sm font-semibold text-[var(--ink-soft)]">
                Mode
              </div>
              <div className="grid grid-cols-3 gap-2">
                {THEME_MODE_OPTIONS.map((opt) => {
                  const selected = themeMode === opt.id;
                  const Icon =
                    opt.id === "light"
                      ? Sun
                      : opt.id === "dark"
                        ? Moon
                        : Monitor;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemeMode(opt.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-[18px] border px-2 py-3 text-center transition active:scale-[0.98]",
                        selected
                          ? "border-[var(--blue)] bg-[var(--blue-soft)] ring-2 ring-[var(--blue)]/15"
                          : "border-[var(--border)] bg-white",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          selected
                            ? "text-[var(--blue)]"
                            : "text-[var(--ink-soft)]",
                        )}
                      />
                      <span className="text-xs font-extrabold text-[var(--ink)]">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Surface>
        </FadeUpItem>
      </Stagger>
      <BottomNav />
    </>
  );
}
