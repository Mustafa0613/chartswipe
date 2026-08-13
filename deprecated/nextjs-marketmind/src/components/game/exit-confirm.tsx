"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { useGameStore } from "@/lib/store";

export function ExitConfirmModal({
  open,
  sessionXp,
  remainingChallenges,
  onStay,
  onLeave,
}: {
  open: boolean;
  sessionXp: number;
  remainingChallenges: number;
  onStay: () => void;
  onLeave: () => void;
}) {
  const skin = useGameStore((s) => s.profile.nekoSkin) ?? "classic";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/30 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-full max-w-md rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-lg)]"
          >
            <div className="flex flex-col items-center text-center">
              <Neko
                skin={skin}
                mood="encourage"
                size={88}
                peek
                showBubble
                bubbleText="Stay?"
                side="right"
              />
              <h2 className="mt-3 text-xl font-bold text-[var(--ink)]">
                Leave?
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                {remainingChallenges > 0
                  ? `${remainingChallenges} charts left`
                  : "Session ends"}
                {sessionXp > 0 ? ` · +${sessionXp} XP kept` : ""}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Button size="lg" className="w-full" onClick={onStay}>
                Stay
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="w-full"
                onClick={onLeave}
              >
                Leave
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
