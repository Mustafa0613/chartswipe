"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ArrowLeft, Moon, Sun, Monitor } from "lucide-react";
import { useGameStore } from "@/lib/store";
import { BottomNav } from "@/components/layout/nav";
import { Neko, NekoSkinPicker } from "@/components/neko/neko";
import { ColorThemePicker } from "@/components/theme/color-theme-picker";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";
import {
  DAILY_TIME_OPTIONS,
  EXPERIENCE_OPTIONS,
  INTEREST_CATEGORIES,
} from "@/lib/constants";
import type {
  DailyGoalMinutes,
  ExperienceLevel,
  InterestCategory,
  NekoSkin,
  ThemeMode,
  ColorTheme,
} from "@/lib/types";
import { THEME_MODE_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const hydrated = useGameStore((s) => s.hydrated);
  const profile = useGameStore((s) => s.profile);
  const updateProfile = useGameStore((s) => s.updateProfile);
  const setNekoSkin = useGameStore((s) => s.setNekoSkin);
  const purchaseNekoSkin = useGameStore((s) => s.purchaseNekoSkin);
  const purchaseColorTheme = useGameStore((s) => s.purchaseColorTheme);
  const setThemeMode = useGameStore((s) => s.setThemeMode);
  const setColorTheme = useGameStore((s) => s.setColorTheme);
  const debugForceMonthKey = useGameStore((s) => s.debugForceMonthKey);

  const [name, setName] = useState(profile.displayName);
  const [minutes, setMinutes] = useState<DailyGoalMinutes>(
    profile.onboarding?.dailyMinutes ?? 5,
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    profile.onboarding?.experience ?? "beginner",
  );
  const [interests, setInterests] = useState<InterestCategory[]>(
    profile.onboarding?.interests ?? [],
  );
  const [saved, setSaved] = useState(false);
  const [interestsSaved, setInterestsSaved] = useState(false);

  useEffect(() => {
    if (hydrated && !profile.onboarded) router.replace("/onboarding");
  }, [hydrated, profile.onboarded, router]);

  useEffect(() => {
    setName(profile.displayName);
    setMinutes(profile.onboarding?.dailyMinutes ?? 5);
    setExperience(profile.onboarding?.experience ?? "beginner");
    setInterests(profile.onboarding?.interests ?? []);
  }, [profile.displayName, profile.onboarding]);

  if (!hydrated || !profile.onboarded) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm font-semibold text-[var(--ink-soft)]">
        Loading…
      </div>
    );
  }

  function toggleInterest(id: InterestCategory) {
    setInterests((prev) => {
      if (id === "beginner-mix") {
        return prev.includes("beginner-mix") ? [] : ["beginner-mix"];
      }
      const withoutMix = prev.filter((x) => x !== "beginner-mix");
      return withoutMix.includes(id)
        ? withoutMix.filter((x) => x !== id)
        : [...withoutMix, id];
    });
  }

  function save() {
    updateProfile({
      displayName: name.trim() || "Investor",
      onboarding: {
        dailyMinutes: minutes,
        experience,
        goals: profile.onboarding?.goals ?? ["company-analysis"],
        interests: interests.length
          ? interests
          : profile.onboarding?.interests ?? ["beginner-mix"],
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  function saveInterests() {
    updateProfile({
      onboarding: {
        dailyMinutes: profile.onboarding?.dailyMinutes ?? minutes,
        experience: profile.onboarding?.experience ?? experience,
        goals: profile.onboarding?.goals ?? ["company-analysis"],
        interests: interests.length ? interests : ["beginner-mix"],
      },
    });
    setInterestsSaved(true);
    setTimeout(() => setInterestsSaved(false), 1600);
  }

  const skin =
    (profile.nekoSkin as string) === "purple" ? "classic" : profile.nekoSkin;
  const themeMode = (profile.themeMode ?? "system") as ThemeMode;
  const colorTheme = (profile.colorTheme ?? "ocean") as ColorTheme;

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
          <div>
            <h2 className="text-lg font-bold">Appearance</h2>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-[var(--ink-soft)]">
              Mode
            </div>
            <div className="grid grid-cols-3 gap-2">
              {THEME_MODE_OPTIONS.map((opt) => {
                const selected = themeMode === opt.id;
                const Icon =
                  opt.id === "light" ? Sun : opt.id === "dark" ? Moon : Monitor;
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
                        selected ? "text-[var(--blue)]" : "text-[var(--ink-soft)]",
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

          <div>
            <div className="mb-2 text-sm font-semibold text-[var(--ink-soft)]">
              Color themes
            </div>
            <ColorThemePicker
              value={colorTheme}
              onChange={setColorTheme}
              onPurchase={purchaseColorTheme}
              coins={profile.coins}
              unlocked={
                profile.unlockedColorThemes?.length
                  ? profile.unlockedColorThemes
                  : ["ocean"]
              }
            />
          </div>
        </Surface>
        </FadeUpItem>

        <FadeUpItem>
        <Surface className="space-y-3 p-5">
          <div>
            <h2 className="text-lg font-bold">Interests</h2>
          </div>
          <div className="space-y-2">
            {INTEREST_CATEGORIES.map((cat) => {
              const selected = interests.includes(cat.id);
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleInterest(cat.id)}
                  whileTap={{ scale: 0.985 }}
                  className={cn(
                    "relative flex w-full items-center gap-3 rounded-[20px] border bg-white p-3.5 text-left transition",
                    selected
                      ? "border-[var(--blue)] ring-2 ring-[var(--blue)]/15"
                      : "border-[var(--border)]",
                  )}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <div className="min-w-0 flex-1 pr-7 text-sm font-bold">
                    {cat.title}
                  </div>
                  {selected && (
                    <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--blue)] text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
          <Button size="lg" className="w-full" onClick={saveInterests}>
            {interestsSaved ? "Interests saved!" : "Save interests"}
          </Button>
        </Surface>
        </FadeUpItem>

        <FadeUpItem>
        <Surface className="p-5">
          <h2 className="mb-3 text-lg font-bold">Shop</h2>
          <NekoSkinPicker
            value={(skin as NekoSkin) ?? "classic"}
            onChange={setNekoSkin}
            onPurchase={purchaseNekoSkin}
            coins={profile.coins}
            unlocked={
              profile.unlockedNekoSkins?.length
                ? profile.unlockedNekoSkins
                : ["classic"]
            }
          />
        </Surface>
        </FadeUpItem>

        <FadeUpItem>
        <Surface className="p-5">
          <h2 className="mb-2 text-lg font-bold">Your stats</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Level" value={String(profile.level)} />
            <Stat label="Experience" value={String(profile.xp)} />
            <Stat label="Market Cash" value={String(profile.coins)} />
            <Stat
              label="Monthly Portfolio"
              value={`$${Math.round(profile.portfolioValue).toLocaleString()}`}
            />
            <Stat label="Streak" value={String(profile.streak)} />
            <Stat label="Rank" value={profile.rank} />
          </dl>
          <button
            type="button"
            className="mt-4 w-full rounded-2xl border border-dashed border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--ink-muted)]"
            onClick={() => {
              const key = profile.monthlyMonthKey || "2026-01";
              const [y, m] = key.split("-").map(Number);
              const prev =
                m === 1
                  ? `${y - 1}-12`
                  : `${y}-${String(m - 1).padStart(2, "0")}`;
              debugForceMonthKey(prev);
            }}
          >
            Test month end (dev)
          </button>
        </Surface>
        </FadeUpItem>
      </Stagger>
      <BottomNav />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-3">
      <dt className="text-xs font-semibold text-[var(--ink-soft)]">{label}</dt>
      <dd className="mt-0.5 font-bold text-[var(--ink)]">{value}</dd>
    </div>
  );
}
