"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Coins, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NekoSkin } from "@/lib/types";
import type { NekoMood } from "@/lib/neko-types";
import { DEFAULT_UNLOCKED_NEKO, NEKO_SHOP } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const CACHE = "v=11";

const NEKO_SKIN_SRC: Record<NekoSkin, string> = {
  classic: `/neko/neko-classic.png?${CACHE}`,
  cream: `/neko/neko-cream.png?${CACHE}`,
  sky: `/neko/neko-sky.png?${CACHE}`,
  inky: `/neko/neko-inky.png?${CACHE}`,
  potato: `/neko/neko-potato.png?${CACHE}`,
  tabby: `/neko/neko-tabby.png?${CACHE}`,
  "night-sky": `/neko/neko-night-sky.png?${CACHE}`,
  // Earn-only skins reuse art until dedicated assets ship
  blossom: `/neko/neko-cream.png?${CACHE}`,
  aurora: `/neko/neko-night-sky.png?${CACHE}`,
  "oracle-glow": `/neko/neko-sky.png?${CACHE}`,
};

/** Default / classic asset */
export const NEKO_IMAGE_SRC = NEKO_SKIN_SRC.classic;

const BUBBLES: Record<NekoMood, string> = {
  idle: "Ready when you are!",
  wave: "Are you ready for your daily lesson?",
  happy: "Yes! Great call!",
  encourage: "That's okay — let's learn!",
  think: "What clues do you see?",
  celebrate: "Level up vibes!",
  streak: "Streak on! Keep going!",
};

export const NEKO_SKIN_META = NEKO_SHOP;

export function Neko({
  skin = "classic",
  mood = "idle",
  size = 120,
  showBubble = false,
  bubbleText,
  className,
  peek: _peek = false,
  side = "right",
}: {
  skin?: NekoSkin;
  mood?: NekoMood;
  size?: number;
  showBubble?: boolean;
  bubbleText?: string;
  className?: string;
  peek?: boolean;
  /** Prefer the right edge — default for every desk / companion placement. */
  side?: "left" | "right";
}) {
  const resolvedSkin: NekoSkin =
    (skin as string) === "purple" ? "classic" : skin;
  const src = NEKO_SKIN_SRC[resolvedSkin] ?? NEKO_SKIN_SRC.classic;
  const message = bubbleText ?? BUBBLES[mood];
  const onRight = side === "right";

  const bounce =
    mood === "happy" || mood === "celebrate"
      ? { y: [0, -10, 0, -5, 0] }
      : mood === "wave"
        ? { y: [0, -4, 0] }
        : mood === "encourage"
          ? { rotate: [0, -3, 0, -2, 0] }
          : { y: [0, -2, 0] };

  return (
    <div
      className={cn(
        "relative inline-flex flex-col",
        onRight ? "items-end" : "items-start",
        className,
      )}
    >
      {showBubble && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          className={cn(
            "mb-2 max-w-[210px] border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] shadow-[var(--shadow)]",
            onRight
              ? "rounded-[20px] rounded-br-md text-right"
              : "rounded-[20px] rounded-bl-md text-left",
          )}
        >
          {message}
        </motion.div>
      )}

      <motion.div
        animate={bounce}
        transition={{
          duration: mood === "idle" || mood === "think" ? 2.6 : 0.65,
          repeat:
            mood === "idle" || mood === "wave" || mood === "think"
              ? Infinity
              : 0,
          repeatDelay: 0.35,
          ease: "easeInOut",
        }}
        style={{ width: size, height: size * 0.72 }}
        className="relative flex select-none items-end justify-center bg-transparent"
        aria-label="Neko"
      >
        {(mood === "happy" || mood === "celebrate" || mood === "streak") && (
          <motion.div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.1 }}
          >
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full bg-[var(--blue)]"
                initial={{ y: 30, x: 16 + i * 18, opacity: 0 }}
                animate={{ y: -8, opacity: [0, 1, 0] }}
                transition={{ duration: 1, delay: i * 0.08 }}
              />
            ))}
          </motion.div>
        )}

        {/* Exact user cat — skin-colored transparent PNG */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="Neko"
          width={size}
          height={size}
          draggable={false}
          className="pointer-events-none h-auto w-full bg-transparent object-contain object-bottom"
        />
      </motion.div>
    </div>
  );
}

type PendingPurchase = {
  id: NekoSkin;
  label: string;
  price: number;
};

export function NekoSkinPicker({
  value,
  onChange,
  onPurchase,
  coins = 0,
  unlocked = DEFAULT_UNLOCKED_NEKO,
}: {
  value: NekoSkin;
  onChange: (s: NekoSkin) => void;
  onPurchase?: (s: NekoSkin) => boolean;
  coins?: number;
  unlocked?: NekoSkin[];
}) {
  const [toast, setToast] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingPurchase | null>(null);

  function trySelect(
    id: NekoSkin,
    label: string,
    price: number,
    owned: boolean,
  ) {
    if (owned) {
      onChange(id);
      return;
    }
    if (!onPurchase) return;
    if (coins < price) {
      setToast("Not enough Market Cash yet");
      window.setTimeout(() => setToast(null), 1800);
      return;
    }
    setPending({ id, label, price });
  }

  function confirmPurchase() {
    if (!pending || !onPurchase) return;
    const ok = onPurchase(pending.id);
    setPending(null);
    if (!ok) {
      setToast("Couldn't unlock that skin");
      window.setTimeout(() => setToast(null), 1800);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {NEKO_SHOP.map((opt) => {
          const owned = unlocked.includes(opt.id) || opt.price === 0;
          const selected =
            value === opt.id ||
            ((value as string) === "purple" && opt.id === "classic");
          const canAfford = coins >= opt.price;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => trySelect(opt.id, opt.label, opt.price, owned)}
              className={cn(
                "relative flex flex-col items-center rounded-[22px] border bg-white p-3 text-center transition active:scale-[0.98]",
                selected
                  ? "border-[var(--blue)] shadow-[var(--shadow)] ring-2 ring-[var(--blue)]/20"
                  : "border-[var(--border)] hover:border-[var(--border-strong)]",
              )}
            >
              {selected && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--blue)] text-white">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              {!owned && (
                <span className="absolute left-2 top-2 text-[var(--ink-muted)]">
                  <Lock className="h-3.5 w-3.5" />
                </span>
              )}
              <Neko skin={opt.id} mood="idle" size={88} />
              <div className="mt-1 text-xs font-extrabold text-[var(--ink)]">
                {opt.label}
              </div>
              <div
                className={cn(
                  "mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold",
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
              </div>
            </button>
          );
        })}
      </div>
      {toast && (
        <p className="text-center text-xs font-bold text-[var(--red)]">{toast}</p>
      )}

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
              aria-labelledby="purchase-confirm-title"
              initial={{ y: 36, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 26 }}
              className="w-full max-w-sm rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-lg)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center">
                <Neko skin={pending.id} mood="wave" size={96} />
              </div>
              <h2
                id="purchase-confirm-title"
                className="mt-3 text-center text-lg font-extrabold text-[var(--ink)]"
              >
                Confirm purchase
              </h2>
              <p className="mt-3 text-center text-sm font-semibold leading-relaxed text-[var(--ink-soft)]">
                Are you sure that you would like to purchase{" "}
                <span className="font-extrabold text-[var(--red)]">
                  {pending.label}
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
