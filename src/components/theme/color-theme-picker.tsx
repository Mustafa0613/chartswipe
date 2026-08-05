"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Coins, Lock, Sparkles } from "lucide-react";
import type { ColorTheme } from "@/lib/types";
import {
  COLOR_THEME_SHOP,
  DEFAULT_UNLOCKED_COLOR_THEMES,
  isColorThemeUnlocked,
  type ColorThemeShopItem,
} from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PendingTheme = ColorThemeShopItem;

export function ColorThemePicker({
  value,
  onChange,
  onPurchase,
  coins = 0,
  unlocked = DEFAULT_UNLOCKED_COLOR_THEMES,
}: {
  value: ColorTheme;
  onChange: (theme: ColorTheme) => void;
  onPurchase?: (theme: ColorTheme) => boolean;
  coins?: number;
  unlocked?: ColorTheme[];
}) {
  const [toast, setToast] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingTheme | null>(null);
  const [justUnlocked, setJustUnlocked] = useState<ColorTheme | null>(null);

  function trySelect(item: ColorThemeShopItem) {
    const owned = isColorThemeUnlocked(item.id, unlocked);
    if (owned) {
      onChange(item.id);
      return;
    }
    if (!onPurchase) return;
    if (coins < item.price) {
      setToast("Not enough Market Cash yet");
      window.setTimeout(() => setToast(null), 1800);
      return;
    }
    setPending(item);
  }

  function confirmPurchase() {
    if (!pending || !onPurchase) return;
    const id = pending.id;
    const ok = onPurchase(id);
    setPending(null);
    if (!ok) {
      setToast("Couldn't unlock that theme");
      window.setTimeout(() => setToast(null), 1800);
      return;
    }
    setJustUnlocked(id);
    window.setTimeout(() => setJustUnlocked(null), 2200);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {COLOR_THEME_SHOP.map((opt) => {
          const owned = isColorThemeUnlocked(opt.id, unlocked);
          const selected = value === opt.id;
          const canAfford = coins >= opt.price;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => trySelect(opt)}
              className={cn(
                "relative flex items-center gap-3 rounded-[18px] border bg-white p-3 text-left transition active:scale-[0.98]",
                selected
                  ? "border-[var(--blue)] ring-2 ring-[var(--blue)]/15"
                  : "border-[var(--border)]",
                !owned && "opacity-55",
              )}
            >
              {!owned && (
                <span className="absolute left-2 top-2 text-[var(--ink-muted)]">
                  <Lock className="h-3.5 w-3.5" />
                </span>
              )}
              {selected && owned && (
                <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--blue)] text-white">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              <span
                className="flex h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] shadow-sm"
                aria-hidden
              >
                <span
                  className="h-full w-1/2"
                  style={{ background: opt.swatch }}
                />
                <span
                  className="h-full w-1/2"
                  style={{ background: opt.soft }}
                />
              </span>
              <span className="min-w-0 flex-1 pr-5">
                <span className="block text-sm font-bold text-[var(--ink)]">
                  <span className="mr-1" aria-hidden>
                    {opt.emoji}
                  </span>
                  {opt.label}
                </span>
                <span className="block text-[11px] font-medium text-[var(--ink-soft)]">
                  {opt.blurb}
                </span>
                <span
                  className={cn(
                    "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                    owned
                      ? "bg-[var(--success-soft)] text-[var(--success)]"
                      : canAfford
                        ? "bg-[var(--blue)] text-white"
                        : "bg-[var(--bg)] text-[var(--ink-muted)]",
                  )}
                >
                  {owned ? (
                    "Owned"
                  ) : (
                    <>
                      <Coins className="h-3 w-3" />
                      {opt.price.toLocaleString()}
                    </>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {toast && (
        <p className="text-center text-xs font-bold text-[var(--red)]">{toast}</p>
      )}

      <AnimatePresence>
        {justUnlocked && (
          <motion.div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="relative w-full max-w-xs overflow-hidden rounded-[24px] border border-[var(--border)] bg-white px-6 py-8 text-center shadow-[var(--shadow-lg)]"
            >
              <motion.div
                className="pointer-events-none absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.4 }}
              >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <motion.span
                    key={i}
                    className="absolute text-lg"
                    style={{ left: `${12 + i * 14}%`, top: "40%" }}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: -40, opacity: [0, 1, 0] }}
                    transition={{ duration: 1.1, delay: i * 0.06 }}
                  >
                    ✨
                  </motion.span>
                ))}
              </motion.div>
              <Sparkles className="mx-auto h-8 w-8 text-[var(--gold)]" />
              <h3 className="mt-3 text-xl font-extrabold text-[var(--ink)]">
                Theme Unlocked!
              </h3>
              <p className="mt-1 text-sm font-semibold text-[var(--ink-soft)]">
                {COLOR_THEME_SHOP.find((t) => t.id === justUnlocked)?.emoji}{" "}
                {COLOR_THEME_SHOP.find((t) => t.id === justUnlocked)?.label} is
                yours
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pending && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/35 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPending(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="theme-purchase-title"
              initial={{ y: 36, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 26 }}
              className="w-full max-w-sm rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-lg)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex h-14 w-14 overflow-hidden rounded-2xl border border-[var(--border)] shadow-sm">
                <span
                  className="h-full w-1/2"
                  style={{ background: pending.swatch }}
                />
                <span
                  className="h-full w-1/2"
                  style={{ background: pending.soft }}
                />
              </div>
              <h2
                id="theme-purchase-title"
                className="mt-3 text-center text-lg font-extrabold text-[var(--ink)]"
              >
                Confirm purchase
              </h2>
              <p className="mt-3 text-center text-sm font-semibold leading-relaxed text-[var(--ink-soft)]">
                Are you sure that you would like to purchase{" "}
                <span className="font-extrabold text-[var(--red)]">
                  {pending.emoji} {pending.label}
                </span>{" "}
                for{" "}
                <span className="font-extrabold text-[var(--success)]">
                  {pending.price.toLocaleString()} Market Cash
                </span>
                ?
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  onClick={() => setPending(null)}
                >
                  Cancel
                </Button>
                <Button size="lg" className="w-full" onClick={confirmPurchase}>
                  Buy
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
