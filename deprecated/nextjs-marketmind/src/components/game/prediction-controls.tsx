"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type PanInfo,
} from "framer-motion";
import type { Confidence, PredictionDirection, StakeAmount } from "@/lib/types";
import { STAKE_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";

/** Fraction of half-track travel below which release is a no-op. */
const DEAD_ZONE = 0.08;

type Intensity = "low" | "medium" | "high";

type SliderPreview = {
  direction: Exclude<PredictionDirection, "neutral">;
  stake: StakeAmount;
  conviction: Intensity;
  risk: Intensity;
  magnitude: number;
};

function haptic(ms = 12) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(ms);
    }
  } catch {
    /* not supported */
  }
}

function formatStake(n: number) {
  return `$${n.toLocaleString()}`;
}

/**
 * Map |offset| / halfTrack (0–1) → allowed StakeAmount bands.
 * Spec anchors: ~10%→$250, ~40%→$750≈$500, ~70%→$1500≈$1000, 100%→$2500.
 */
function stakeFromMagnitude(
  magnitude: number,
  affordable: readonly StakeAmount[],
): StakeAmount | null {
  if (magnitude < DEAD_ZONE) return null;

  let ideal: StakeAmount;
  if (magnitude < 0.25) ideal = 250;
  else if (magnitude < 0.55) ideal = 500;
  else if (magnitude < 0.8) ideal = 1000;
  else ideal = 2500;

  const can = affordable.filter((s) => s <= ideal);
  return can[can.length - 1] ?? affordable[0] ?? null;
}

function convictionFromMagnitude(magnitude: number): Intensity {
  if (magnitude < 0.35) return "low";
  if (magnitude < 0.7) return "medium";
  return "high";
}

function confidenceFromConviction(c: Intensity): Confidence {
  return c;
}

function IntensityDot({ level, active }: { level: Intensity; active: boolean }) {
  const fill =
    level === "low"
      ? "bg-[var(--blue)]"
      : level === "medium"
        ? "bg-amber-400"
        : "bg-[var(--red)]";
  return (
    <span
      className={cn(
        "inline-block h-1.5 w-1.5 rounded-full transition-opacity",
        fill,
        active ? "opacity-100" : "opacity-25",
      )}
    />
  );
}

export function PredictionControls({
  onPredict,
  disabled,
  portfolioValue = 10_000,
}: {
  onPredict: (
    direction: PredictionDirection,
    confidence: Confidence,
    stake: StakeAmount,
  ) => void;
  disabled?: boolean;
  portfolioValue?: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [halfTrack, setHalfTrack] = useState(120);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<SliderPreview | null>(null);
  const [committed, setCommitted] = useState(false);
  const lastBand = useRef<StakeAmount | null>(null);

  const x = useMotionValue(0);
  const affordable = STAKE_OPTIONS.filter(
    (s) => s <= portfolioValue,
  ) as StakeAmount[];

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      // Knob sits inset; travel is half of usable track.
      setHalfTrack(Math.max(80, (w - 44) / 2));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fillProgress = useTransform(x, (v) => {
    if (halfTrack <= 0) return 0;
    return Math.max(-1, Math.min(1, v / halfTrack));
  });

  const trackGlow = useTransform(fillProgress, (p) => {
    const a = Math.min(0.45, Math.abs(p) * 0.5);
    if (Math.abs(p) < DEAD_ZONE) return "transparent";
    if (p < 0) return `rgba(239, 68, 68, ${a})`;
    return `rgba(34, 197, 94, ${a})`;
  });

  function readOffset(offsetX: number): SliderPreview | null {
    const mag = Math.min(1, Math.abs(offsetX) / halfTrack);
    const stake = stakeFromMagnitude(mag, affordable);
    if (!stake || offsetX === 0) return null;
    if (Math.abs(offsetX) / halfTrack < DEAD_ZONE) return null;
    const direction = offsetX > 0 ? "up" : "down";
    const conviction = convictionFromMagnitude(mag);
    return {
      direction,
      stake,
      conviction,
      risk: conviction,
      magnitude: mag,
    };
  }

  useMotionValueEvent(x, "change", (v) => {
    if (disabled || committed) return;
    const next = readOffset(v);
    if (next?.stake !== lastBand.current && next) {
      haptic(6);
      lastBand.current = next.stake;
    }
    if (!next) lastBand.current = null;
    setPreview(next);
  });

  function springHome() {
    void animate(x, 0, { type: "spring", stiffness: 520, damping: 28, mass: 0.7 });
  }

  function lockIn(p: SliderPreview) {
    if (disabled || committed) return;
    haptic(22);
    setCommitted(true);
    setPreview(p);
    // Brief locked beat, then hand off to existing reveal pipeline.
    window.setTimeout(() => {
      onPredict(p.direction, confidenceFromConviction(p.conviction), p.stake);
    }, 420);
  }

  function handleDragStart() {
    if (disabled || committed) return;
    setDragging(true);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (disabled || committed) return;
    setDragging(false);
    const next = readOffset(info.offset.x);
    lastBand.current = null;
    if (!next) {
      setPreview(null);
      springHome();
      return;
    }
    // Snap knob to signed band edge for a crisp lock feel, then submit.
    const sign = next.direction === "up" ? 1 : -1;
    const target = sign * Math.min(halfTrack, Math.abs(info.offset.x));
    void animate(x, target, {
      type: "spring",
      stiffness: 480,
      damping: 32,
    });
    lockIn(next);
  }

  const live = preview;
  const directionLabel =
    live?.direction === "up"
      ? "Bullish"
      : live?.direction === "down"
        ? "Bearish"
        : "No Trade";
  const convictionLabel = live
    ? live.conviction === "low"
      ? "Low"
      : live.conviction === "medium"
        ? "Medium"
        : "High"
    : "—";
  const riskLabel = convictionLabel;
  const investLabel = live ? formatStake(live.stake) : "—";

  return (
    <div className="space-y-3">
      <motion.div
        layout
        className="overflow-hidden rounded-[22px] border border-[var(--border)] bg-white/90 px-3 py-3 shadow-sm"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
            Conviction
          </p>
          <span className="rounded-full bg-[var(--bg)] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[var(--ink-soft)]">
            Portfolio {formatStake(Math.round(portfolioValue))}
          </span>
        </div>

        {/* Live feedback */}
        <motion.div
          layout
          className="mb-3 grid grid-cols-4 gap-1.5 text-center"
        >
          {(
            [
              {
                key: "dir",
                label: "Side",
                value: directionLabel,
                tone:
                  live?.direction === "up"
                    ? "text-[var(--success)]"
                    : live?.direction === "down"
                      ? "text-[var(--red)]"
                      : "text-[var(--ink-muted)]",
              },
              {
                key: "conv",
                label: "Conviction",
                value: convictionLabel,
                tone: "text-[var(--ink)]",
              },
              {
                key: "inv",
                label: "Invest",
                value: investLabel,
                tone: "text-[var(--ink)]",
              },
              {
                key: "risk",
                label: "Risk",
                value: riskLabel,
                tone:
                  live?.risk === "high"
                    ? "text-[var(--red)]"
                    : live?.risk === "medium"
                      ? "text-amber-600"
                      : "text-[var(--ink-muted)]",
              },
            ] as const
          ).map((cell) => (
            <motion.div
              key={cell.key}
              animate={{
                scale: dragging && live ? 1.02 : 1,
                opacity: committed && !live ? 0.5 : 1,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="rounded-[14px] bg-[var(--bg)] px-1 py-2"
            >
              <div className="text-[9px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                {cell.label}
              </div>
              <motion.div
                key={`${cell.key}-${cell.value}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "mt-0.5 text-[12px] font-extrabold tabular-nums leading-tight",
                  cell.tone,
                )}
              >
                {cell.value}
              </motion.div>
              {cell.key === "conv" && live && (
                <div className="mt-1 flex justify-center gap-0.5">
                  <IntensityDot level="low" active />
                  <IntensityDot
                    level="medium"
                    active={live.conviction !== "low"}
                  />
                  <IntensityDot
                    level="high"
                    active={live.conviction === "high"}
                  />
                </div>
              )}
              {cell.key === "risk" && live && (
                <div className="mt-1 flex justify-center gap-0.5">
                  <IntensityDot level="low" active />
                  <IntensityDot level="medium" active={live.risk !== "low"} />
                  <IntensityDot level="high" active={live.risk === "high"} />
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Slider track */}
        <div className="relative px-1 pb-1 pt-2">
          <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-extrabold uppercase tracking-wider">
            <span className="inline-flex items-center gap-1 text-[var(--red)]">
              <ArrowDown className="h-3 w-3" strokeWidth={3} />
              Short
            </span>
            <span className="text-[var(--ink-muted)]">No Trade</span>
            <span className="inline-flex items-center gap-1 text-[var(--success)]">
              Long
              <ArrowUp className="h-3 w-3" strokeWidth={3} />
            </span>
          </div>

          <div
            ref={trackRef}
            className="relative mx-auto h-14 w-full max-w-md"
          >
            {/* Gradient rail */}
            <div
              className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full border border-[var(--border)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]"
              style={{
                background:
                  "linear-gradient(90deg, #EF4444 0%, #F87171 18%, #94A3B8 46%, #94A3B8 54%, #4ADE80 82%, #22C55E 100%)",
              }}
            >
              <motion.div
                className="absolute inset-0"
                style={{ background: trackGlow }}
              />
            </div>

            {/* Center tick */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 shadow-sm" />

            {/* Knob */}
            <motion.div
              drag={disabled || committed ? false : "x"}
              dragConstraints={{ left: -halfTrack, right: halfTrack }}
              dragElastic={0.06}
              dragMomentum={false}
              style={{ x, left: "50%", marginLeft: -22 }}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              whileTap={{ cursor: "grabbing" }}
              animate={{
                scale: committed ? 1.08 : dragging ? 1.18 : 1,
              }}
              transition={{ type: "spring", stiffness: 480, damping: 26 }}
              className={cn(
                "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-grab touch-none select-none items-center justify-center rounded-full border-[3px] bg-white shadow-[0_8px_22px_rgba(15,23,42,0.18)]",
                committed && live?.direction === "up" && "border-[var(--success)]",
                committed && live?.direction === "down" && "border-[var(--red)]",
                !committed && live?.direction === "up" && "border-[var(--success)]",
                !committed && live?.direction === "down" && "border-[var(--red)]",
                !live && "border-slate-400",
              )}
            >
              <motion.div
                className={cn(
                  "h-3.5 w-3.5 rounded-full",
                  live?.direction === "up" && "bg-[var(--success)]",
                  live?.direction === "down" && "bg-[var(--red)]",
                  !live && "bg-slate-400",
                )}
                animate={{ scale: dragging ? 1.25 : 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 28 }}
              />
            </motion.div>
          </div>

          <p className="mt-2 text-center text-[10px] font-semibold text-[var(--ink-muted)]">
            {committed
              ? "Locked — revealing…"
              : "Drag left or right. Release to lock."}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
