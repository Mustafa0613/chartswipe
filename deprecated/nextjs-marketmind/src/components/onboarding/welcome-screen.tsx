"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Neko } from "@/components/neko/neko";
import { Surface } from "@/components/ui/surface";
import {
  fadeUpVariants,
  motionSafeTransition,
  motionSafeVariants,
  staggerContainerVariants,
} from "@/lib/motion";
import type { NekoMood } from "@/lib/neko-types";
import { Brain, LineChart, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const FEATURES: {
  icon: LucideIcon;
  title: string;
  body: string;
}[] = [
  {
    icon: LineChart,
    title: "Analyze Real Charts",
    body: "Predict what happens next using real historical market data.",
  },
  {
    icon: Brain,
    title: "Learn As You Play",
    body: "Every challenge teaches you something new about investing.",
  },
  {
    icon: Trophy,
    title: "Level Up",
    body: "Earn XP, keep your streak alive, and sharpen your chart skills.",
  },
];

export function WelcomeScreen({
  onGetStarted,
}: {
  onGetStarted: () => void | Promise<void>;
}) {
  const reduced = useReducedMotion();
  const [mood, setMood] = useState<NekoMood>("wave");
  const [busy, setBusy] = useState(false);
  const [signInNote, setSignInNote] = useState(false);

  async function handleStart() {
    if (busy) return;
    setBusy(true);
    setMood("happy");
    if (!reduced) {
      await new Promise((r) => setTimeout(r, 700));
    }
    await onGetStarted();
  }

  return (
    <motion.div
      className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8"
      initial={reduced ? false : { opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0, y: -12 }}
      transition={motionSafeTransition(reduced, { duration: 0.35 })}
    >
      <div className="text-center text-sm font-extrabold tracking-tight text-[var(--ink)]">
        Market<span className="text-[var(--blue)]">Mind</span>
      </div>

      <div className="mt-6 flex flex-1 flex-col items-stretch">
        <div className="relative flex w-full flex-col items-end">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={motionSafeTransition(reduced, {
              type: "spring",
              stiffness: 280,
              damping: 22,
            })}
            className="relative mb-3 max-w-[280px] rounded-[22px] rounded-br-md border border-[var(--border)] bg-white px-4 py-3.5 text-right shadow-[var(--shadow)]"
          >
            <p className="text-sm font-extrabold leading-snug text-[var(--ink)]">
              Hi! I&apos;m Neko
            </p>
            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--ink-soft)]">
              I&apos;ll help you learn investing with fun challenges, real
              historical charts, and helpful coaching.
              <br />
              Let&apos;s build your investing skills together!
            </p>
            <span
              aria-hidden
              className="absolute -bottom-2 right-8 h-3.5 w-3.5 rotate-45 border-b border-r border-[var(--border)] bg-white"
            />
          </motion.div>

          <Neko skin="classic" mood={mood} size={200} side="right" />
        </div>

        <motion.div
          className="mt-5 w-full text-center"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionSafeTransition(reduced, { duration: 0.3, delay: 0.08 })}
        >
          <h1 className="text-[1.85rem] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
            Welcome to Market
            <span className="text-[var(--blue)]">Mind</span>!
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-relaxed text-[var(--ink-soft)]">
            Learn how to think like an investor—one chart at a time.
          </p>
        </motion.div>

        <motion.div
          className="mt-7 w-full space-y-2.5"
          variants={motionSafeVariants(reduced, staggerContainerVariants)}
          initial="hidden"
          animate="show"
        >
          {FEATURES.map((f) => (
            <motion.div
              key={f.title}
              variants={motionSafeVariants(reduced, fadeUpVariants)}
              transition={motionSafeTransition(reduced)}
            >
              <Surface className="flex items-start gap-3 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--blue)]">
                  <f.icon className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <div className="min-w-0 pt-0.5">
                  <div className="text-sm font-extrabold text-[var(--ink)]">
                    {f.title}
                  </div>
                  <p className="mt-0.5 text-xs font-medium leading-snug text-[var(--ink-soft)]">
                    {f.body}
                  </p>
                </div>
              </Surface>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="mt-8 space-y-3">
        <Button
          size="lg"
          className="w-full"
          disabled={busy}
          onClick={() => void handleStart()}
        >
          Let&apos;s Get Started
        </Button>
        <button
          type="button"
          className="w-full text-center text-sm font-semibold text-[var(--ink-soft)] transition hover:text-[var(--blue)]"
          onClick={() => setSignInNote(true)}
        >
          Already have an account?{" "}
          <span className="text-[var(--blue)]">Sign In</span>
        </button>
        {signInNote && (
          <p className="text-center text-xs font-semibold text-[var(--ink-muted)]">
            Sign-in isn&apos;t available yet — continue as a guest for now.
          </p>
        )}
      </div>
    </motion.div>
  );
}
