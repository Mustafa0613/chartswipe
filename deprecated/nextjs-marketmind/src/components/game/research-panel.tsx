"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { ResearchType, Scenario } from "@/lib/types";
import type { Bar, IndicatorId, MarketSeries } from "@/lib/market";
import { buildIndicatorCoachTips, getMarketSeries } from "@/lib/market";
import { RESEARCH_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import { Neko } from "@/components/neko/neko";
import { cn } from "@/lib/utils";
import { BookOpen, Clock, LineChart, Sparkles, X } from "lucide-react";

const ICONS: Record<ResearchType, React.ReactNode> = {
  overview: <BookOpen className="h-4 w-4" />,
  timeline: <Clock className="h-4 w-4" />,
  financials: <LineChart className="h-4 w-4" />,
  "ai-summary": <Sparkles className="h-4 w-4" />,
};

export function ResearchPanel({
  scenario,
  unlocked,
  onUnlock,
  indicators,
  candles,
  nekoSkin = "classic",
  hideIdentity = false,
  series,
}: {
  scenario: Scenario;
  unlocked: ResearchType[];
  onUnlock: (t: ResearchType) => void;
  indicators?: IndicatorId[];
  candles?: Bar[];
  nekoSkin?: import("@/lib/types").NekoSkin;
  hideIdentity?: boolean;
  series?: MarketSeries;
}) {
  const resolved =
    series ??
    getMarketSeries(scenario);
  // Prefer caller-provided series so tips match the on-screen chart
  const tips = buildIndicatorCoachTips(
    indicators || candles
      ? {
          ...resolved,
          indicators: indicators ?? resolved.indicators,
          before: candles ?? resolved.before,
        }
      : resolved,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 pt-1">
          <h3 className="text-lg font-extrabold text-[var(--ink)]">
            Neko&apos;s coaching
          </h3>
          <p className="text-xs font-semibold text-[var(--ink-soft)]">
            {hideIdentity
              ? "Read the tape — I coach concepts, never spoil the call."
              : "I'll teach concepts — never spoil the answer."}
          </p>
        </div>
        <Neko skin={nekoSkin} mood="think" size={72} side="right" className="shrink-0" />
      </div>

      <div className="space-y-2">
        {tips.map((tip) => (
          <motion.div
            key={tip}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[18px] border border-[var(--blue)]/25 bg-[var(--blue-soft)] px-3.5 py-3 text-sm font-medium leading-relaxed text-[var(--ink)]"
          >
            {tip}
          </motion.div>
        ))}
      </div>

      <div>
        <h4 className="mb-2 text-sm font-extrabold text-[var(--ink)]">
          Optional deeper research
        </h4>
        <p className="mb-2 text-[11px] font-semibold text-[var(--ink-muted)]">
          Extra context costs a little XP. Still no spoilers.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(RESEARCH_LABELS) as ResearchType[]).map((type) => {
            const meta = RESEARCH_LABELS[type];
            const isOpen = unlocked.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => onUnlock(type)}
                disabled={isOpen}
                className={cn(
                  "rounded-[18px] border p-3 text-left transition",
                  isOpen
                    ? "border-[var(--blue)] bg-[var(--blue-soft)]"
                    : "border-[var(--border)] bg-white hover:border-[var(--blue)]",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <span className="text-[var(--blue)]">{ICONS[type]}</span>
                    {meta.title}
                  </div>
                  <span className="text-[10px] font-bold text-[var(--blue)]">
                    {isOpen ? "OPEN" : meta.costLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {meta.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {unlocked.map((type) => (
          <motion.div
            key={type}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <ResearchContent
              scenario={scenario}
              type={type}
              hideIdentity={hideIdentity}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ResearchContent({
  scenario,
  type,
  hideIdentity,
}: {
  scenario: Scenario;
  type: ResearchType;
  hideIdentity?: boolean;
}) {
  return (
    <Surface tone="blue" className="p-4">
      <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wide text-[var(--blue)]">
        {RESEARCH_LABELS[type].title}
      </div>
      {type === "overview" && (
        <div className="space-y-2 text-sm text-[var(--ink-soft)]">
          <p>
            {hideIdentity
              ? scenario.overview.replace(
                  new RegExp(scenario.company, "gi"),
                  "This company",
                )
              : scenario.overview}
          </p>
          {!hideIdentity && (
            <p>
              <span className="font-bold text-[var(--ink)]">Competitors: </span>
              {scenario.competitors.join(", ")}
            </p>
          )}
        </div>
      )}
      {type === "timeline" && (
        <ul className="space-y-3">
          {scenario.timeline.map((e) => (
            <li key={e.year + e.title} className="flex gap-3 text-sm">
              <span className="w-16 shrink-0 text-[10px] font-extrabold text-[var(--blue)]">
                {e.year}
              </span>
              <div>
                <div className="font-bold text-[var(--ink)]">{e.title}</div>
                <div className="text-[var(--ink-soft)]">{e.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {type === "financials" && (
        <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(scenario.financials).map(([k, v]) =>
            v ? (
              <div
                key={k}
                className="rounded-2xl bg-[var(--blue-soft)] px-3 py-2 text-sm"
              >
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                  {k.replace(/([A-Z])/g, " $1")}
                </dt>
                <dd className="font-bold text-[var(--ink)]">{v}</dd>
              </div>
            ) : null,
          )}
        </dl>
      )}
      {type === "ai-summary" && (
        <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
          {scenario.aiSummary}
        </p>
      )}
    </Surface>
  );
}

export function ResearchDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close coaching"
            className="fixed inset-0 z-40 bg-[var(--ink)]/25 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-[32px] border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-lg)] md:inset-y-0 md:right-0 md:left-auto md:w-[420px] md:max-h-none md:rounded-none md:rounded-l-[32px]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Coaching</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
