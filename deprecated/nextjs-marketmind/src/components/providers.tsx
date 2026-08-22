"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useGameStore } from "@/lib/store";
import { applyDocumentTheme } from "@/lib/theme";
import { PortfolioToast } from "@/components/portfolio/portfolio-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  const setHydrated = useGameStore((s) => s.setHydrated);
  const ensureMonthly = useGameStore((s) => s.ensureMonthlyPortfolio);
  const themeMode = useGameStore((s) => s.profile.themeMode ?? "system");
  const colorTheme = useGameStore((s) => s.profile.colorTheme ?? "ocean");

  useEffect(() => {
    setHydrated(true);
    ensureMonthly();
  }, [setHydrated, ensureMonthly]);

  useEffect(() => {
    applyDocumentTheme(themeMode, colorTheme);

    if (themeMode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyDocumentTheme("system", colorTheme);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [themeMode, colorTheme]);

  return (
    <MotionConfig reducedMotion="user">
      {children}
      <PortfolioToast />
    </MotionConfig>
  );
}
