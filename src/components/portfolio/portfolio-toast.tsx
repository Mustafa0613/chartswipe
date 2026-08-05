"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/lib/store";

/** Short celebration banners for personal bests and month rollover. */
export function PortfolioToast() {
  const personalBestToast = useGameStore((s) => s.profile.personalBestToast);
  const monthRolloverToast = useGameStore((s) => s.profile.monthRolloverToast);
  const clearPersonalBestToast = useGameStore((s) => s.clearPersonalBestToast);
  const clearMonthRolloverToast = useGameStore((s) => s.clearMonthRolloverToast);

  const message = monthRolloverToast || personalBestToast;
  const isRollover = Boolean(monthRolloverToast);

  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(() => {
      if (isRollover) clearMonthRolloverToast();
      else clearPersonalBestToast();
    }, 3200);
    return () => window.clearTimeout(t);
  }, [
    message,
    isRollover,
    clearMonthRolloverToast,
    clearPersonalBestToast,
  ]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex justify-center px-4"
        >
          <div
            className={
              isRollover
                ? "rounded-2xl border-2 border-[var(--gold)] bg-white px-4 py-2.5 text-center shadow-lg"
                : "rounded-2xl border-2 border-[var(--success)] bg-white px-4 py-2.5 text-center shadow-lg"
            }
          >
            <p className="text-sm font-extrabold text-[var(--ink)]">{message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
