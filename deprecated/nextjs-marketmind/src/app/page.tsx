"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/lib/store";
import { HomeHub } from "@/components/home/home-hub";
import { BottomNav } from "@/components/layout/nav";

export default function HomePage() {
  const router = useRouter();
  const hydrated = useGameStore((s) => s.hydrated);
  const onboarded = useGameStore((s) => s.profile.onboarded);

  useEffect(() => {
    if (hydrated && !onboarded) {
      router.replace("/onboarding");
    }
  }, [hydrated, onboarded, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm font-bold text-[var(--ink-muted)]">
        Loading MarketMind…
      </div>
    );
  }

  if (!onboarded) return null;

  return (
    <>
      <HomeHub />
      <BottomNav />
    </>
  );
}
