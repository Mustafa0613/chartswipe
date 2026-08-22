import type {
  Confidence,
  PredictionDirection,
  ResearchType,
  Scenario,
  SkillId,
  StakeAmount,
  UserProfile,
} from "./types";
import {
  CONFIDENCE_MULTIPLIER,
  MARKET_CASH,
  NEUTRAL_BAND_PERCENT,
  RESEARCH_COST,
  SKILL_META,
} from "./constants";

/** Lowest the virtual practice account is allowed to fall. */
const BALANCE_FLOOR = 500;

export function isPredictionCorrect(
  direction: PredictionDirection,
  scenario: Pick<Scenario, "correctDirection" | "actualMovePercent">,
): boolean {
  if (direction === "neutral") {
    return Math.abs(scenario.actualMovePercent) < NEUTRAL_BAND_PERCENT;
  }
  return direction === scenario.correctDirection;
}

/**
 * Settle a call against the virtual portfolio using an explicit stake.
 * Neutral / no-trade commits $0. Correctness does not change the formula —
 * long profits when price rises, short profits when price falls.
 */
export function settleTrade(args: {
  balance: number;
  direction: PredictionDirection;
  stake: number;
  movePercent: number;
}): { stake: number; pnl: number; balance: number } {
  if (args.direction === "neutral" || args.stake <= 0) {
    return { stake: 0, pnl: 0, balance: args.balance };
  }
  const stake = Math.min(args.stake, Math.max(0, args.balance - BALANCE_FLOOR));
  if (stake <= 0) {
    return { stake: 0, pnl: 0, balance: args.balance };
  }
  const side = args.direction === "up" ? 1 : -1;
  const pnl = Math.round(stake * (args.movePercent / 100) * side * 100) / 100;
  const balance = Math.max(
    BALANCE_FLOOR,
    Math.round((args.balance + pnl) * 100) / 100,
  );
  return { stake, pnl, balance };
}

export function computeRewardMultiplier(researchUsed: ResearchType[]): number {
  const penalty = researchUsed.reduce((sum, r) => sum + RESEARCH_COST[r], 0);
  return Math.max(0.25, 1 - penalty);
}

/** Tuned slower for long-term levels — roughly ~60% of the old curve. */
export function baseXpForScenario(scenario: Scenario): number {
  return 22 + scenario.difficulty * 10;
}

/**
 * Score a prediction for knowledge XP only.
 * Market Cash is awarded at lesson/milestone boundaries — never here —
 * so the per-round reward moment stays about the portfolio.
 */
export function scorePrediction(args: {
  scenario: Scenario;
  direction: PredictionDirection;
  confidence: Confidence;
  researchUsed: ResearchType[];
  stake?: StakeAmount | number;
}): {
  correct: boolean;
  xpEarned: number;
  /** Always 0 — Market Cash comes from milestones. */
  coinsEarned: number;
  skillGains: Partial<Record<SkillId, number>>;
} {
  const correct = isPredictionCorrect(args.direction, args.scenario);
  const mult =
    CONFIDENCE_MULTIPLIER[args.confidence] *
    computeRewardMultiplier(args.researchUsed);
  const base = baseXpForScenario(args.scenario);

  let xpEarned = 0;
  if (correct) {
    const sideFactor = args.direction === "neutral" ? 0.8 : 1;
    xpEarned = Math.round(base * mult * sideFactor);
  } else {
    xpEarned = Math.round(6 * computeRewardMultiplier(args.researchUsed));
  }

  const skillGains: Partial<Record<SkillId, number>> = {};
  for (const skill of args.scenario.skills) {
    skillGains[skill] = correct ? 18 + args.scenario.difficulty * 4 : 6;
  }
  if (args.researchUsed.includes("financials")) {
    skillGains.fundamental = (skillGains.fundamental ?? 0) + 5;
  }
  if (
    args.researchUsed.includes("overview") ||
    args.researchUsed.includes("timeline")
  ) {
    skillGains.research = (skillGains.research ?? 0) + 5;
  }

  return { correct, xpEarned, coinsEarned: 0, skillGains };
}

export function buildCoachMessage(args: {
  scenario: Scenario;
  direction: PredictionDirection;
  correct: boolean;
  researchUsed: ResearchType[];
}): string {
  const { scenario, direction, correct } = args;
  const call =
    direction === "up" ? "long" : direction === "down" ? "short" : "no trade";
  const actual =
    scenario.actualMovePercent > 0
      ? `rose ${Math.abs(scenario.actualMovePercent).toFixed(1)}%`
      : `fell ${Math.abs(scenario.actualMovePercent).toFixed(1)}%`;

  if (direction === "neutral") {
    return correct
      ? `You sat out and price only ${actual} — capital preserved.`
      : `You sat out, but price ${actual}. That was a move worth taking.`;
  }

  if (correct) {
    return `You went ${call} and price ${actual}. ${scenario.outcomeExplanation}`;
  }

  return `You went ${call}, but price ${actual}. Practice focus: ${SKILL_META[scenario.skills[0]].label}.`;
}

export function buildWeeklyReport(profile: UserProfile): string {
  const accuracy =
    profile.totalPredictions === 0
      ? 0
      : Math.round(
          (profile.correctPredictions / profile.totalPredictions) * 100,
        );

  const rankedSkills = [...profile.skills].sort((a, b) => b.xp - a.xp);
  const strongest = rankedSkills[0];
  const weakest = rankedSkills[rankedSkills.length - 1];

  const topSector =
    Object.entries(profile.favoriteSectors).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "Technology";

  return `Your accuracy sits at ${accuracy}% across ${profile.totalPredictions} predictions. You are strongest in ${strongest.label}. You struggle most with ${weakest.label}. Favorite sector focus: ${topSector}. Next week, practice scenarios that stress ${weakest.label.toLowerCase()}.`;
}

/** Market Cash granted when a lesson/session wraps up. */
export function marketCashForSession(args: {
  mode: "daily" | "endless" | "events";
  correct: number;
  total: number;
  streak: number;
}): number {
  if (args.total <= 0) return 0;
  let cash = 0;
  if (args.mode === "daily") cash += MARKET_CASH.dailyChallenge;
  else if (args.mode === "events") cash += MARKET_CASH.historicalEvent;
  else cash += MARKET_CASH.lessonComplete;

  if (args.correct === args.total && args.total >= 3) {
    cash += MARKET_CASH.perfectLesson;
  }
  if (args.streak > 0) {
    cash += Math.min(
      MARKET_CASH.streakBonusCap,
      args.streak * MARKET_CASH.streakBonusPerDay,
    );
  }
  return cash;
}
