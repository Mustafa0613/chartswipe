"use client";

import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";
import { Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";
import { CompanyLogo } from "@/components/ui/company-logo";
import { FadeUp, FadeUpItem, Stagger } from "@/components/motion/fade-up";
import { useGameStore } from "@/lib/store";
import { Landmark } from "lucide-react";

const EVENTS = [
  {
    tag: "Dot-Com",
    title: "Bubble burst",
    blurb: "When growth stories outran cash flow.",
    scenarioId: "nflx-dotcom-adjacent",
  },
  {
    tag: "2008",
    title: "Financial crisis",
    blurb: "Funding stress, leverage, and contagion.",
    scenarioId: "lehman-2008",
  },
  {
    tag: "COVID",
    title: "Crash & rebound",
    blurb: "Panic selling — then structural winners.",
    scenarioId: "amzn-covid-2020",
  },
  {
    tag: "AI Boom",
    title: "Estimate revisions",
    blurb: "When demand rewrote the valuation debate.",
    scenarioId: "nvda-ai-2023",
  },
  {
    tag: "Mania",
    title: "Peak multiples",
    blurb: "Momentum can be real — until the cycle turns.",
    scenarioId: "coin-2021-peak",
  },
];

export function EventsView() {
  const startSession = useGameStore((s) => s.startSession);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-28 md:px-8 md:pb-10">
      <FadeUp>
        <header>
          <div className="mb-2 inline-flex items-center gap-2 text-[var(--gold)]">
            <Landmark className="h-5 w-5" />
            <span className="text-sm font-semibold">Historical Events</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold">
            Practice with market history
          </h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold text-[var(--ink-soft)]">
            You only see information available at that moment. Predict, then
            learn what actually happened.
          </p>
        </header>
      </FadeUp>

      <Stagger className="grid gap-3 md:grid-cols-2" stagger={0.05}>
        {EVENTS.map((event, i) => {
          const scenario = SCENARIOS.find((s) => s.id === event.scenarioId);
          return (
            <FadeUpItem key={event.tag}>
              <Surface
                tone={i % 2 === 0 ? "blue" : "default"}
                className="flex h-full flex-col p-4"
              >
                <div className="font-pixel text-[8px] text-[var(--ink-muted)]">
                  {event.tag.toUpperCase()}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {event.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">{event.blurb}</p>
                {scenario && (
                  <div className="mt-3 flex items-center gap-3">
                    <CompanyLogo
                      company={scenario.company}
                      ticker={scenario.ticker}
                      logoUrl={scenario.logoUrl}
                      logoDomain={scenario.logoDomain}
                      size={36}
                    />
                    <p className="text-xs font-bold text-[var(--ink-muted)]">
                      {scenario.ticker} · {scenario.historicalDate}
                    </p>
                  </div>
                )}
                <Link href="/play/events" className="mt-4">
                  <Button
                    className="w-full"
                    variant="secondary"
                    onClick={() => startSession("events")}
                  >
                    Enter scenario
                  </Button>
                </Link>
              </Surface>
            </FadeUpItem>
          );
        })}
      </Stagger>
    </div>
  );
}
