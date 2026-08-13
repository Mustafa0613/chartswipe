"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "@/lib/store";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { WelcomeScreen } from "@/components/onboarding/welcome-screen";
import { motionSafeTransition } from "@/lib/motion";

export default function OnboardingPage() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const hydrated = useGameStore((s) => s.hydrated);
  const onboarded = useGameStore((s) => s.profile.onboarded);
  const onboardingStarted = useGameStore((s) => s.profile.onboardingStarted);
  const startOnboarding = useGameStore((s) => s.startOnboarding);

  /** Local gate so welcome can animate out before questions mount. */
  const [showWelcome, setShowWelcome] = useState<boolean | null>(null);

  useEffect(() => {
    if (hydrated && onboarded) {
      router.replace("/");
    }
  }, [hydrated, onboarded, router]);

  useEffect(() => {
    if (!hydrated || onboarded) return;
    setShowWelcome(!onboardingStarted);
  }, [hydrated, onboarded, onboardingStarted]);

  async function handleGetStarted() {
    startOnboarding();
    setShowWelcome(false);
  }

  if (!hydrated || showWelcome === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-[var(--ink-muted)]">
        Loading…
      </div>
    );
  }

  if (onboarded) return null;

  return (
    <AnimatePresence mode="wait">
      {showWelcome ? (
        <WelcomeScreen key="welcome" onGetStarted={handleGetStarted} />
      ) : (
        <motion.div
          key="flow"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionSafeTransition(reduced, { duration: 0.4 })}
        >
          <OnboardingFlow />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
