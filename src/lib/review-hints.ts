import type { ConceptQuestion, Scenario, SkillId } from "./types";
import { summarizeMarket } from "./candles";
import { getMarketSeries } from "./market";

/** Short coaching focus notes — teach without spoiling direction. */
export function learningFocusForScenario(scenario: Scenario, seed?: string): string {
  const candles = getMarketSeries(scenario, seed).before;
  const snap = summarizeMarket(candles);
  const skill = scenario.skills[0] as SkillId | undefined;
  const concept = scenario.concepts[0]?.toLowerCase() ?? "";

  const pool: string[] = [];

  if (snap.trend === "Bullish" || snap.trend === "Bearish") {
    pool.push("Watch the trend.");
  } else {
    pool.push("Chop — wait for a break.");
  }

  if (snap.averageVolume === "High") {
    pool.push("Volume is loud.");
  } else if (snap.averageVolume === "Low") {
    pool.push("Quiet volume.");
  }

  if (snap.volatility === "High") {
    pool.push("High volatility.");
  }

  if (skill === "technical" || concept.includes("support") || concept.includes("resistance")) {
    pool.push("Check support & resistance.");
  }
  if (skill === "technical" || concept.includes("rsi") || concept.includes("momentum")) {
    pool.push("Check momentum.");
  }
  if (skill === "fundamental" || concept.includes("earnings") || concept.includes("valuation")) {
    pool.push("Link chart to company.");
  }
  if (skill === "psychology" || concept.includes("fomo") || concept.includes("fear")) {
    pool.push("Evidence over emotion.");
  }
  if (skill === "news" || scenario.newsAtTime.length > 0) {
    pool.push("What changed here?");
  }

  pool.push("Read the last candles.");

  let h = 0;
  for (let i = 0; i < scenario.id.length; i++) h = (h + scenario.id.charCodeAt(i) * (i + 1)) % pool.length;
  return pool[h] ?? pool[0];
}

export function learningFocusForConcept(question: ConceptQuestion): string {
  const bySkill: Partial<Record<SkillId, string>> = {
    technical: "What is the chart saying?",
    fundamental: "What does the number mean?",
    risk: "What's the downside?",
    psychology: "What would calm you do?",
    research: "What evidence do you need?",
    news: "What new info matters?",
    patterns: "Name the pattern first.",
  };
  return bySkill[question.skill] ?? "Eliminate wrong answers.";
}

export function shuffleItems<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
