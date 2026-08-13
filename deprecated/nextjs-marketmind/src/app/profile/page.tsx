"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/lib/store";
import { ProfileView } from "@/components/profile/profile-view";
import { BottomNav } from "@/components/layout/nav";

export default function ProfilePage() {
  const router = useRouter();
  const hydrated = useGameStore((s) => s.hydrated);
  const onboarded = useGameStore((s) => s.profile.onboarded);

  useEffect(() => {
    if (hydrated && !onboarded) router.replace("/onboarding");
  }, [hydrated, onboarded, router]);

  if (!hydrated || !onboarded) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm font-bold text-[var(--ink-muted)]">
        Loading…
      </div>
    );
  }

  return (
    <>
      <ProfileView />
      <BottomNav />
    </>
  );
}
