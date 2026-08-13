"use client";

import Link from "next/link";
import { useGameStore } from "@/lib/store";
import { Neko } from "@/components/neko/neko";
import { Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";
import { FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { Infinity as InfinityIcon, Landmark, Flame } from "lucide-react";

export function PracticeHub() {
  const profile = useGameStore((s) => s.profile);

  return (
    <Stagger className="mx-auto max-w-lg space-y-5 px-4 py-6 pb-28">
      <FadeUpItem>
        <header className="text-center">
          <div className="flex justify-end">
            <Neko
              skin={profile.nekoSkin ?? "classic"}
              mood="wave"
              size={110}
              showBubble
              bubbleText="Extra practice makes stronger instincts!"
              side="right"
            />
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Practice</h1>
          <p className="text-sm font-semibold text-[var(--ink-soft)]">
            Play as long as you want — no pressure, just growth
          </p>
        </header>
      </FadeUpItem>

      <FadeUpItem>
        <Link href="/play/endless" className="block">
          <Surface interactive tone="blue" className="p-5">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-white">
              <InfinityIcon className="h-5 w-5 text-[var(--blue-deep)]" />
            </div>
            <h2 className="font-display text-xl font-bold">Endless Market</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Unlimited company challenges. Predict, learn with Neko.
            </p>
            <div className="mt-3 text-sm font-extrabold text-[var(--blue-deep)]">
              Play now →
            </div>
          </Surface>
        </Link>
      </FadeUpItem>

      <FadeUpItem>
        <Link href="/events" className="block">
          <Surface interactive className="p-5">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--gold-soft)]">
              <Landmark className="h-5 w-5 text-[var(--gold)]" />
            </div>
            <h2 className="font-display text-xl font-bold">Historical Events</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Crises, bubbles, and legendary company stories.
            </p>
            <div className="mt-3 text-sm font-extrabold text-[var(--blue-deep)]">
              Enter archive →
            </div>
          </Surface>
        </Link>
      </FadeUpItem>

      <FadeUpItem>
        <Link href="/play/daily">
          <Button size="lg" className="w-full" variant="secondary">
            <Flame className="h-4 w-4" />
            Jump into Daily Lesson
          </Button>
        </Link>
      </FadeUpItem>
    </Stagger>
  );
}
