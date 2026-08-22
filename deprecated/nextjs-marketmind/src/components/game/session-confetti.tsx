"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

const COLORS = [
  "var(--blue)",
  "var(--red)",
  "var(--success)",
  "#fbbf24",
  "#ffffff",
];

type Piece = {
  id: number;
  x: number;
  delay: number;
  duration: number;
  rotate: number;
  color: string;
  w: number;
  h: number;
  round: boolean;
};

/** Lightweight confetti burst — skips entirely when prefers-reduced-motion. */
export function SessionConfetti({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        x: (i % 12) * (100 / 11) + (i % 3) * 2 - 4,
        delay: (i % 8) * 0.04,
        duration: 1.35 + (i % 5) * 0.12,
        rotate: (i % 2 === 0 ? 1 : -1) * (180 + (i % 6) * 40),
        color: COLORS[i % COLORS.length],
        w: 6 + (i % 4),
        h: 8 + (i % 5),
        round: i % 5 === 0,
      })),
    [],
  );

  if (!active || reduced) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0"
          style={{
            left: `${p.x}%`,
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.round ? 999 : 2,
          }}
          initial={{ y: -12, opacity: 1, rotate: 0, scale: 1 }}
          animate={{
            y: ["0%", "110%"],
            opacity: [1, 1, 0],
            rotate: p.rotate,
            scale: [1, 0.85],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}
