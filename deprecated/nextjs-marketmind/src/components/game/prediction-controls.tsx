"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import type { Confidence, PredictionDirection, StakeAmount } from "@/lib/types";
import { STAKE_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, X } from "lucide-react";

/** Fraction of swipe travel below which a release is a no-op. */
const DEAD_ZONE = 0.09;
/** A drag this much more horizontal than vertical reads as "skip". */
const SIDEWAYS_RATIO = 1.4;

export type TapeSide = "long" | "short" | "skip";

type Intensity = "low" | "medium" | "high";

export type TapeDraft = {
  side: TapeSide;
  stake: StakeAmount;
  conviction: Intensity;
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

export function formatMoney(n: number) {
  return `$${Math.round(n).toLocaleString()}`;
}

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

function directionOf(side: TapeSide): PredictionDirection {
  return side === "long" ? "up" : side === "short" ? "down" : "neutral";
}

/**
 * Drag anywhere on the tape: up = long, down = short, sideways = skip.
 * Distance from the start point sizes the wager.
 */
export function useTapeSwipe({
  onPredict,
  portfolioValue,
  disabled,
}: {
  onPredict: (
    direction: PredictionDirection,
    confidence: Confidence,
    stake: StakeAmount,
    opts?: { timedOut?: boolean },
  ) => void;
  portfolioValue: number;
  disabled?: boolean;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(180);
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState<TapeDraft | null>(null);
  const [committed, setCommitted] = useState(false);
  const lastStake = useRef<StakeAmount | null>(null);
  const submitTimer = useRef<number | null>(null);

  const affordable = STAKE_OPTIONS.filter(
    (s) => s <= portfolioValue,
  ) as StakeAmount[];
  const minStake = affordable[0] ?? 250;
  const maxStake = affordable[affordable.length - 1] ?? 2500;

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(120, el.clientHeight * 0.55));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (submitTimer.current != null) window.clearTimeout(submitTimer.current);
    };
  }, []);

  const read = useCallback(
    (dx: number, dy: number): TapeDraft | null => {
      const sideways =
        Math.abs(dx) > Math.abs(dy) * SIDEWAYS_RATIO &&
        Math.abs(dx) / travel > DEAD_ZONE;
      if (sideways) {
        return { side: "skip", stake: 0 as StakeAmount, conviction: "low", magnitude: 0 };
      }
      const mag = Math.min(1, Math.abs(dy) / travel);
      if (mag < DEAD_ZONE) return null;
      const stake = stakeFromMagnitude(mag, affordable);
      if (!stake) return null;
      return {
        side: dy < 0 ? "long" : "short",
        stake,
        conviction: convictionFromMagnitude(mag),
        magnitude: mag,
      };
    },
    [affordable, travel],
  );

  const submit = useCallback(
    (next: TapeDraft, opts?: { timedOut?: boolean }) => {
      if (disabled || committed) return;
      haptic(22);
      setCommitted(true);
      setDraft(next);
      if (submitTimer.current != null) window.clearTimeout(submitTimer.current);
      submitTimer.current = window.setTimeout(() => {
        submitTimer.current = null;
        onPredict(
          directionOf(next.side),
          next.conviction,
          next.stake,
          opts,
        );
      }, 420);
    },
    [committed, disabled, onPredict],
  );

  /** Button taps commit at the drafted size, or the floor if untouched. */
  const commitSide = useCallback(
    (side: TapeSide) => {
      if (disabled || committed) return;
      if (side === "skip") {
        submit({ side, stake: 0 as StakeAmount, conviction: "low", magnitude: 0 });
        return;
      }
      const stake = draft?.stake && draft.side !== "skip" ? draft.stake : minStake;
      submit({
        side,
        stake,
        conviction: draft?.conviction ?? "low",
        magnitude: draft?.magnitude ?? DEAD_ZONE,
      });
    },
    [committed, disabled, draft, minStake, submit],
  );

  /** Clock expired — desk fee path (not a voluntary skip). */
  const commitTimeout = useCallback(() => {
    if (disabled || committed) return;
    submit(
      { side: "skip", stake: 0 as StakeAmount, conviction: "low", magnitude: 0 },
      { timedOut: true },
    );
  }, [committed, disabled, submit]);

  const surfaceProps = {
    onPanStart: () => {
      if (disabled || committed) return;
      setDragging(true);
    },
    onPan: (_: unknown, info: PanInfo) => {
      if (disabled || committed) return;
      const next = read(info.offset.x, info.offset.y);
      if (next && next.stake !== lastStake.current) {
        haptic(6);
        lastStake.current = next.stake;
      }
      if (!next) lastStake.current = null;
      setDraft(next);
    },
    onPanEnd: (_: unknown, info: PanInfo) => {
      if (disabled || committed) return;
      setDragging(false);
      lastStake.current = null;
      const next = read(info.offset.x, info.offset.y);
      if (!next) {
        setDraft(null);
        return;
      }
      submit(next);
    },
  };

  const wagerPct = draft && draft.side !== "skip"
    ? (draft.stake / Math.max(1, portfolioValue)) * 100
    : 0;

  return {
    surfaceRef,
    surfaceProps,
    draft,
    dragging,
    committed,
    commitSide,
    commitTimeout,
    wagerPct,
    floorPct: (minStake / Math.max(1, portfolioValue)) * 100,
    maxPct: (maxStake / Math.max(1, portfolioValue)) * 100,
  };
}

/** Glow + stamp that float over the chart while dragging. */
export function TapeSwipeOverlay({
  draft,
  dragging,
  committed,
}: {
  draft: TapeDraft | null;
  dragging: boolean;
  committed: boolean;
}) {
  const side = draft?.side ?? null;
  const glow =
    side === "long"
      ? "rgba(34,197,94,"
      : side === "short"
        ? "rgba(239,68,68,"
        : side === "skip"
          ? "rgba(245,181,68,"
          : null;
  const strength = draft ? Math.max(0.12, draft.magnitude * 0.3) : 0;

  return (
    <>
      <motion.div
        className="pointer-events-none absolute inset-0 z-20"
        animate={{ opacity: draft ? 1 : 0 }}
        transition={{ duration: 0.15 }}
        style={{
          background: glow
            ? side === "long"
              ? `linear-gradient(to top, transparent 35%, ${glow}${strength}))`
              : side === "short"
                ? `linear-gradient(to bottom, transparent 35%, ${glow}${strength}))`
                : `radial-gradient(60% 50% at 50% 50%, ${glow}${strength}), transparent 70%)`
            : "transparent",
        }}
      />

      <AnimatePresence>
        {draft && (
          <motion.div
            key="stamp"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: committed ? 1.06 : 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
          >
            <div
              className={cn(
                "tape-mono rounded-xl border px-4 py-2 text-center backdrop-blur-sm",
                side === "long" && "border-[var(--tape-long)] bg-[rgba(34,197,94,0.12)]",
                side === "short" && "border-[var(--tape-short)] bg-[rgba(239,68,68,0.12)]",
                side === "skip" && "border-[var(--tape-skip)] bg-[rgba(245,181,68,0.12)]",
              )}
            >
              <div
                className={cn(
                  "text-lg font-bold tracking-[0.2em]",
                  side === "long" && "text-[var(--tape-long)]",
                  side === "short" && "text-[var(--tape-short)]",
                  side === "skip" && "text-[var(--tape-skip)]",
                )}
              >
                {side === "long" ? "LONG" : side === "short" ? "SHORT" : "SKIP"}
              </div>
              {side !== "skip" && draft && (
                <div className="mt-0.5 text-[11px] tracking-[0.14em] text-[var(--tape-dim)]">
                  {formatMoney(draft.stake)}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edge hints while dragging with nothing committed yet */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center"
        animate={{ opacity: dragging && !draft ? 0.7 : 0 }}
      >
        <span className="tape-label text-[var(--tape-long)]">Long</span>
      </motion.div>
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center"
        animate={{ opacity: dragging && !draft ? 0.7 : 0 }}
      >
        <span className="tape-label text-[var(--tape-short)]">Short</span>
      </motion.div>
    </>
  );
}

/** AT RISK · PULL TO SIZE — the wager fill under the tape. */
export function TapeWagerBar({
  draft,
  wagerPct,
  floorPct,
  maxPct,
}: {
  draft: TapeDraft | null;
  wagerPct: number;
  floorPct: number;
  maxPct: number;
}) {
  const side = draft?.side ?? null;
  const fill = maxPct > 0 ? Math.min(100, (wagerPct / maxPct) * 100) : 0;

  return (
    <div className="px-0.5">
      <div className="flex items-baseline justify-between">
        <span className="tape-label">At risk</span>
        <span
          className={cn(
            "tape-mono text-[11px] font-bold tracking-[0.12em]",
            draft && side !== "skip"
              ? "text-[var(--tape-text)]"
              : "text-[var(--tape-dim)]",
          )}
        >
          {draft && side !== "skip"
            ? `${formatMoney(draft.stake)} · ${wagerPct.toFixed(1)}%`
            : "PULL TO SIZE"}
        </span>
      </div>

      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--tape-line-soft)]">
        <motion.div
          className={cn(
            "h-full rounded-full",
            side === "short" ? "bg-[var(--tape-short)]" : "bg-[var(--tape-long)]",
          )}
          animate={{ width: `${fill}%` }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
        />
      </div>

      <div className="mt-1 flex items-baseline justify-between">
        <span className="tape-mono text-[9px] tracking-[0.1em] text-[var(--tape-faint)]">
          floor {floorPct.toFixed(1)}%
        </span>
        <span className="tape-mono text-[9px] tracking-[0.1em] text-[var(--tape-faint)]">
          max {maxPct.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}

/** SHORT · SKIP · LONG */
export function TapeTradeButtons({
  draft,
  disabled,
  onPick,
}: {
  draft: TapeDraft | null;
  disabled?: boolean;
  onPick: (side: TapeSide) => void;
}) {
  const active = draft?.side ?? null;

  const buttons: {
    side: TapeSide;
    label: string;
    icon: typeof ChevronUp;
    color: string;
    glow: string;
  }[] = [
    {
      side: "short",
      label: "Short",
      icon: ChevronDown,
      color: "var(--tape-short)",
      glow: "rgba(239,68,68,0.35)",
    },
    {
      side: "skip",
      label: "Skip",
      icon: X,
      color: "var(--tape-skip)",
      glow: "rgba(245,181,68,0.3)",
    },
    {
      side: "long",
      label: "Long",
      icon: ChevronUp,
      color: "var(--tape-long)",
      glow: "rgba(34,197,94,0.35)",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {buttons.map((b) => {
        const on = active === b.side;
        const Icon = b.icon;
        return (
          <motion.button
            key={b.side}
            type="button"
            disabled={disabled}
            onClick={() => onPick(b.side)}
            animate={{
              scale: on ? 1.03 : 1,
              boxShadow: on ? `0 0 22px ${b.glow}` : "0 0 0 rgba(0,0,0,0)",
            }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 460, damping: 26 }}
            className="flex flex-col items-center gap-0.5 rounded-xl border py-2 disabled:opacity-40"
            style={{
              borderColor: on ? b.color : "var(--tape-line)",
              background: on
                ? `color-mix(in srgb, ${b.color} 14%, transparent)`
                : "var(--tape-panel)",
            }}
          >
            <Icon
              className="h-4 w-4"
              strokeWidth={2.5}
              style={{ color: b.color }}
            />
            <span
              className="tape-mono text-[11px] font-bold tracking-[0.18em]"
              style={{ color: b.color }}
            >
              {b.label.toUpperCase()}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
