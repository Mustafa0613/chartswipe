"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Confidence,
  GameMode,
  LearningGoal,
  OnboardingAnswers,
  OnboardingDraft,
  PredictionDirection,
  PredictionResult,
  ResearchType,
  Scenario,
  ConceptQuestion,
  StakeAmount,
} from "./types";
import {
  createDefaultProfile,
  DAILY_TIME_OPTIONS,
  DEFAULT_UNLOCKED_NEKO,
  levelFromXp,
  MARKET_CASH,
  migrateLegacyRank,
  NEKO_SHOP,
  PORTFOLIO_START,
  SEASON_POINTS,
} from "./constants";
import {
  applyLivePersonalBests,
  ensureMonthlyPortfolio,
  migratePortfolioToMonthly,
} from "./monthly-portfolio";
import {
  applyAchievementUnlocks,
  dailySeasonBonus,
  grantCollectionTickers,
  refreshWorldProgress,
  syncProgression,
  addSeasonPoints,
} from "./progress-apply";
import { masterRankFromProfile } from "./progression";
import { CURRENT_SEASON } from "./seasons";
import {
  DEFAULT_BADGE,
  DEFAULT_BACKGROUND,
  DEFAULT_CARD,
  DEFAULT_FRAME,
  DEFAULT_TITLE,
  DEFAULT_VICTORY,
  identityById,
} from "./identity";
import type { AchievementId, ColorTheme, NekoSkin, SkillId } from "./types";
import {
  getConceptQuestions,
  getScenariosForMode,
} from "./scenarios";
import {
  buildCoachMessage,
  marketCashForSession,
  scorePrediction,
  settleTrade,
} from "./coaching";
import { streakContinues, todayKey } from "./utils";
import type { UserProfile } from "./types";
import {
  DEFAULT_UNLOCKED_COLOR_THEMES,
  getColorThemeItem,
  isColorThemeUnlocked,
} from "./theme";
import { shuffleItems } from "./review-hints";

export type SessionItem =
  | { kind: "scenario"; scenario: Scenario; seed: string }
  | { kind: "concept"; question: ConceptQuestion };

let roundCounter = 0;

/**
 * A round seed fixes the timeframe, indicator set, and price path for one
 * challenge, so replays and mistake reviews show the exact same chart.
 */
function scenarioItem(scenario: Scenario): SessionItem {
  roundCounter += 1;
  return {
    kind: "scenario",
    scenario,
    seed: `${scenario.id}#${Date.now().toString(36)}${roundCounter}`,
  };
}

export type SessionPhase =
  | "research"
  | "predict"
  | "result"
  | "concept"
  | "review-intro"
  | "review"
  | "review-result"
  | "review-explain"
  | "complete";

interface SessionState {
  mode: GameMode;
  items: SessionItem[];
  index: number;
  researchUsed: ResearchType[];
  phase: SessionPhase;
  lastResult: PredictionResult | null;
  sessionCorrect: number;
  sessionTotal: number;
  sessionXp: number;
  /** Virtual portfolio value when this session began. */
  sessionStartBalance: number;
  /** Running profit/loss for the session, in dollars. */
  sessionPnl: number;
  /** Market Cash earned this session (milestone wrap bonus). */
  sessionMarketCash: number;
  /** Challenges missed in the main round (for Mistake Review). */
  mistakes: SessionItem[];
  /** Consecutive clock run-outs — AFK prompt fires at 2. */
  timeoutStreak: number;
  /** Neko is asking if the player is still at the desk. */
  afkPrompt: boolean;
  /** Shuffled review queue. */
  reviewQueue: SessionItem[];
  reviewIndex: number;
  /** Snapshot of main-round score before review. */
  originalCorrect: number;
  originalTotal: number;
  reviewCorrect: number;
  reviewTotal: number;
  reviewXp: number;
  /** Last review attempt outcome (for UI). */
  reviewLastCorrect: boolean | null;
  reviewLastXp: number;
  reviewExplainText: string | null;
}

interface GameStore {
  hydrated: boolean;
  profile: UserProfile;
  session: SessionState | null;
  setHydrated: (v: boolean) => void;
  /** Mark welcome dismissed and begin the question flow. */
  startOnboarding: () => void;
  /** Persist in-progress onboarding step + answers. */
  saveOnboardingDraft: (draft: OnboardingDraft) => void;
  completeOnboarding: (answers: OnboardingAnswers, name?: string) => void;
  resetProgress: () => void;
  startSession: (mode: GameMode) => void;
  openResearch: (type: ResearchType) => void;
  submitPrediction: (
    direction: PredictionDirection,
    confidence: Confidence,
    stake: StakeAmount,
    liveOutcome?: {
      actualMovePercent: number;
      correctDirection: PredictionDirection;
    },
    opts?: { timedOut?: boolean },
  ) => void;
  submitConcept: (optionIndex: number) => { correct: boolean; explanation: string };
  advanceAfterResult: () => void;
  beginMistakeReview: () => void;
  submitReviewPrediction: (
    direction: PredictionDirection,
    confidence: Confidence,
    stake?: StakeAmount,
    liveOutcome?: {
      actualMovePercent: number;
      correctDirection: PredictionDirection;
    },
  ) => void;
  submitReviewConcept: (optionIndex: number) => {
    correct: boolean;
    explanation: string;
  };
  advanceReview: () => void;
  endSession: () => void;
  /** Player confirmed they're still here after two clock run-outs. */
  dismissAfkPrompt: () => void;
  setNekoSkin: (skin: import("./types").NekoSkin) => void;
  /** Spend coins to unlock a Neko skin. Returns false if locked / can't afford. */
  purchaseNekoSkin: (skin: import("./types").NekoSkin) => boolean;
  /** Spend Market Cash to unlock a color accent theme. */
  purchaseColorTheme: (theme: import("./types").ColorTheme) => boolean;
  /** Archive prior month if needed, award cash, reset to $10k. */
  ensureMonthlyPortfolio: () => void;
  /** Clear the short personal-best toast. */
  clearPersonalBestToast: () => void;
  /** Clear the month-rollover reward toast. */
  clearMonthRolloverToast: () => void;
  /**
   * Dev/test: force rollover as if `fromMonthKey` just ended.
   * Pass e.g. "2026-07" while the real month is August.
   */
  debugForceMonthKey: (fromMonthKey: string) => void;
  /** @deprecated Use ensureMonthlyPortfolio — soft-resets current month only. */
  resetPortfolioSeason: (seasonKey?: string) => void;
  completeLesson: (lessonId: string, xpReward: number) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "displayName" | "onboarding" | "nekoSkin" | "themeMode" | "colorTheme" | "equippedTitle" | "equippedFrame" | "equippedVictoryEffect" | "equippedCardBorder" | "equippedPortfolioBadge" | "equippedBackground">>) => void;
  setThemeMode: (mode: import("./types").ThemeMode) => void;
  setColorTheme: (theme: import("./types").ColorTheme) => void;
  /** Spend Market Cash on an identity cosmetic from the rotating shop. */
  purchaseIdentity: (identityId: string) => boolean;
  /** Mark achievement toasts as seen (avoid spam). */
  markAchievementsSeen: (ids: AchievementId[]) => void;
}

function emptyReviewFields(): Pick<
  SessionState,
  | "mistakes"
  | "reviewQueue"
  | "reviewIndex"
  | "originalCorrect"
  | "originalTotal"
  | "reviewCorrect"
  | "reviewTotal"
  | "reviewXp"
  | "reviewLastCorrect"
  | "reviewLastXp"
  | "reviewExplainText"
> {
  return {
    mistakes: [],
    reviewQueue: [],
    reviewIndex: 0,
    originalCorrect: 0,
    originalTotal: 0,
    reviewCorrect: 0,
    reviewTotal: 0,
    reviewXp: 0,
    reviewLastCorrect: null,
    reviewLastXp: 0,
    reviewExplainText: null,
  };
}

function difficultyFromExperience(exp: OnboardingAnswers["experience"]): number {
  switch (exp) {
    case "beginner":
      return 1;
    case "basic":
      return 2;
    case "invested":
      return 3;
    case "advanced":
      return 4;
  }
}

function buildDailyItems(answers: OnboardingAnswers | null): SessionItem[] {
  const minutes = answers?.dailyMinutes ?? 5;
  const challengeCount =
    DAILY_TIME_OPTIONS.find((o) => o.value === minutes)?.challenges ?? 8;
  const stockCount = Math.max(3, challengeCount - 2);
  const experience = answers?.experience ?? "basic";
  const bias = difficultyFromExperience(experience);
  const interests = answers?.interests;
  const scenarios = getScenariosForMode("daily", stockCount, bias, interests);
  const concepts = getConceptQuestions(2, experience);
  const items: SessionItem[] = scenarios.map(scenarioItem);
  // Insert concepts near the end
  if (concepts[0]) items.push({ kind: "concept", question: concepts[0] });
  if (concepts[1]) items.push({ kind: "concept", question: concepts[1] });
  // Add one event-tagged scenario if available as "historical market event"
  const event = getScenariosForMode("events", 1, bias, interests)[0];
  if (event) items.push(scenarioItem(event));
  return items;
}

function applyStreak(profile: UserProfile): UserProfile {
  const today = todayKey();
  const { continue: canContinue, broken } = streakContinues(profile.lastPlayDate);
  let streak = profile.streak;
  if (profile.lastPlayDate === today) {
    // already counted today
  } else if (canContinue && profile.lastPlayDate) {
    streak = broken ? 1 : streak + 1;
  } else {
    streak = 1;
  }
  return {
    ...profile,
    streak,
    longestStreak: Math.max(profile.longestStreak, streak),
    lastPlayDate: today,
  };
}

type SetFn = (
  partial:
    | Partial<GameStore>
    | ((state: GameStore) => Partial<GameStore>),
) => void;
type GetFn = () => GameStore;

/** Apply completion rewards and mark session complete (after review if needed). */
function finishLessonSession(
  set: SetFn,
  get: GetFn,
  session: SessionState,
) {
  const { profile } = get();
  let nextProfile = { ...profile };
  const prevLevel = profile.level;
  const perfect =
    session.sessionTotal >= 3 &&
    session.sessionCorrect >= session.sessionTotal;

  // Daily Market Challenge — one of the most valuable activities
  if (session.mode === "daily") {
    nextProfile.dailyCompletedDate = todayKey();
    nextProfile.xp += 180;
    nextProfile = dailySeasonBonus(nextProfile, perfect);
  }

  const cash = marketCashForSession({
    mode: session.mode,
    correct: session.sessionCorrect,
    total: session.sessionTotal,
    streak: nextProfile.streak,
  });
  nextProfile.coins += cash;
  nextProfile = syncProgression(nextProfile);

  // Level-up Market Cash bonus
  if (nextProfile.level > prevLevel) {
    nextProfile.coins +=
      MARKET_CASH.levelUp * (nextProfile.level - prevLevel);
  }

  const applied = applyAchievementUnlocks(nextProfile);
  nextProfile = applied.profile;

  set({
    profile: nextProfile,
    session: {
      ...session,
      phase: "complete",
      sessionMarketCash: cash + (nextProfile.level > prevLevel
        ? MARKET_CASH.levelUp * (nextProfile.level - prevLevel)
        : 0),
      sessionXp:
        session.sessionXp + (session.mode === "daily" ? 180 : 0),
      index: Math.max(session.index, session.items.length),
    },
  });
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      hydrated: false,
      profile: createDefaultProfile(),
      session: null,

      setHydrated: (v) => set({ hydrated: v }),

      startOnboarding: () => {
        const { profile } = get();
        if (profile.onboardingStarted) return;
        set({
          profile: {
            ...profile,
            onboardingStarted: true,
            onboardingDraft: profile.onboardingDraft ?? {
              step: 0,
              dailyMinutes: 5,
              experience: "beginner",
              goals: ["company-analysis"],
              interests: [],
              name: "",
            },
          },
        });
      },

      saveOnboardingDraft: (draft) => {
        const { profile } = get();
        set({
          profile: {
            ...profile,
            onboardingStarted: true,
            onboardingDraft: draft,
          },
        });
      },

      completeOnboarding: (answers, name) => {
        set({
          profile: {
            ...createDefaultProfile(),
            onboarded: true,
            onboardingStarted: true,
            onboarding: answers,
            onboardingDraft: null,
            displayName: name?.trim() || "Investor",
          },
        });
      },

      resetProgress: () =>
        set({ profile: createDefaultProfile(), session: null }),

      startSession: (mode) => {
        const ensured = ensureMonthlyPortfolio(get().profile);
        if (ensured.didRollover) {
          set({ profile: ensured.profile });
        }
        const { profile } = get();
        let items: SessionItem[] = [];
        const bias = difficultyFromExperience(
          profile.onboarding?.experience ?? "basic",
        );

        if (mode === "daily") {
          items = buildDailyItems(profile.onboarding);
        } else if (mode === "endless") {
          items = getScenariosForMode(
            "endless",
            1,
            bias,
            profile.onboarding?.interests,
          ).map(scenarioItem);
        } else {
          items = getScenariosForMode(
            "events",
            1,
            bias,
            profile.onboarding?.interests,
          ).map(scenarioItem);
        }

        const first = items[0];
        set({
          session: {
            mode,
            items,
            index: 0,
            researchUsed: [],
            phase: first?.kind === "concept" ? "concept" : "research",
            lastResult: null,
            sessionCorrect: 0,
            sessionTotal: 0,
            sessionXp: 0,
            sessionStartBalance: profile.portfolioValue,
            sessionPnl: 0,
            sessionMarketCash: 0,
            timeoutStreak: 0,
            afkPrompt: false,
            ...emptyReviewFields(),
          },
        });
      },

      openResearch: (type) => {
        const { session } = get();
        if (!session || (session.phase !== "research" && session.phase !== "review"))
          return;
        if (session.researchUsed.includes(type)) return;
        set({
          session: {
            ...session,
            researchUsed: [...session.researchUsed, type],
          },
        });
      },

      submitPrediction: (direction, confidence, stake, liveOutcome, opts) => {
        const ensured = ensureMonthlyPortfolio(get().profile);
        if (ensured.didRollover) {
          set({ profile: ensured.profile });
        }
        const { session, profile } = get();
        if (!session) return;
        const item = session.items[session.index];
        if (!item || item.kind !== "scenario") return;

        const timedOut = !!opts?.timedOut;
        const scenario = liveOutcome
          ? {
              ...item.scenario,
              actualMovePercent: liveOutcome.actualMovePercent,
              correctDirection: liveOutcome.correctDirection,
            }
          : item.scenario;

        const scored = timedOut
          ? {
              correct: false,
              xpEarned: 2,
              coinsEarned: 0,
              skillGains: {} as Partial<Record<SkillId, number>>,
            }
          : scorePrediction({
              scenario,
              direction,
              confidence,
              researchUsed: session.researchUsed,
              stake,
            });

        const coachMessage = timedOut
          ? `Clock ran out — desk fee taken. Price ${
              scenario.actualMovePercent >= 0 ? "rose" : "fell"
            } ${Math.abs(scenario.actualMovePercent).toFixed(1)}%. Call faster next tape.`
          : buildCoachMessage({
              scenario,
              direction,
              correct: scored.correct,
              researchUsed: session.researchUsed,
            });

        const BALANCE_FLOOR = 500;
        let trade: { stake: number; pnl: number; balance: number };
        if (timedOut) {
          // Flat desk fee: ~2.5% of bank, at least $250, at most $1,000
          const fee = Math.min(
            1000,
            Math.max(250, Math.round(profile.portfolioValue * 0.025)),
          );
          const penalty = Math.min(
            fee,
            Math.max(0, profile.portfolioValue - BALANCE_FLOOR),
          );
          trade = {
            stake: penalty,
            pnl: -penalty,
            balance: Math.max(
              BALANCE_FLOOR,
              Math.round((profile.portfolioValue - penalty) * 100) / 100,
            ),
          };
        } else {
          trade = settleTrade({
            balance: profile.portfolioValue,
            direction,
            stake: direction === "neutral" ? 0 : stake,
            movePercent: scenario.actualMovePercent,
          });
        }

        const result: PredictionResult = {
          scenarioId: scenario.id,
          direction: timedOut ? "neutral" : direction,
          confidence,
          correct: scored.correct,
          actualMovePercent: scenario.actualMovePercent,
          xpEarned: scored.xpEarned,
          coinsEarned: 0,
          researchUsed: session.researchUsed,
          coachMessage,
          timestamp: new Date().toISOString(),
          pnl: trade.pnl,
          stake: trade.stake,
          portfolioAfter: trade.balance,
          timedOut,
        };

        const isTrade = trade.stake > 0;
        const nextStreak = scored.correct
          ? (profile.monthlyWinStreak ?? 0) + 1
          : 0;
        const nextBestStreak = Math.max(
          profile.monthlyBestWinStreak ?? 0,
          nextStreak,
        );

        const nextTimeoutStreak = timedOut ? (session.timeoutStreak ?? 0) + 1 : 0;
        const afkPrompt = timedOut && nextTimeoutStreak >= 2;

        let nextProfile: UserProfile = {
          ...profile,
          xp: profile.xp + scored.xpEarned,
          // Market Cash is milestone-only — not awarded per trade
          coins: profile.coins,
          portfolioValue: trade.balance,
          portfolioPeak: Math.max(profile.portfolioPeak, trade.balance),
          portfolioTrades:
            profile.portfolioTrades + (isTrade ? 1 : 0),
          largestWin: Math.max(profile.largestWin, trade.pnl),
          largestLoss: Math.min(profile.largestLoss, trade.pnl),
          monthlyCorrect:
            (profile.monthlyCorrect ?? 0) + (scored.correct && isTrade ? 1 : 0),
          monthlyWinStreak: isTrade
            ? nextStreak
            : (profile.monthlyWinStreak ?? 0),
          monthlyBestWinStreak: isTrade
            ? nextBestStreak
            : (profile.monthlyBestWinStreak ?? 0),
          totalPredictions: profile.totalPredictions + 1,
          correctPredictions:
            profile.correctPredictions + (scored.correct ? 1 : 0),
          highConvictionWins:
            (profile.highConvictionWins ?? 0) +
            (scored.correct && confidence === "high" && trade.stake >= 1000
              ? 1
              : 0),
          recentResults: [result, ...profile.recentResults].slice(0, 60),
          favoriteSectors: {
            ...profile.favoriteSectors,
            [item.scenario.sector]:
              (profile.favoriteSectors[item.scenario.sector] ?? 0) + 1,
          },
          skills: profile.skills.map((s) => {
            const gain = scored.skillGains[s.id] ?? 0;
            if (!gain) return s;
            const xp = s.xp + gain;
            return { ...s, xp, level: Math.floor(xp / 100) + 1 };
          }),
        };

        nextProfile = applyStreak(nextProfile);
        nextProfile = grantCollectionTickers(
          nextProfile,
          item.scenario.ticker,
          item.scenario.sector,
        );
        if (scored.correct) {
          nextProfile = addSeasonPoints(
            nextProfile,
            SEASON_POINTS.predictionCorrect,
          );
        }
        nextProfile = syncProgression(nextProfile);
        nextProfile = applyAchievementUnlocks(nextProfile).profile;

        const pb = applyLivePersonalBests(nextProfile);
        nextProfile = pb.profile;
        if (pb.toast) {
          nextProfile = {
            ...nextProfile,
            personalBestToast: pb.toast,
          };
        }

        set({
          profile: nextProfile,
          session: {
            ...session,
            phase: "result",
            lastResult: result,
            sessionCorrect: session.sessionCorrect + (scored.correct ? 1 : 0),
            sessionTotal: session.sessionTotal + 1,
            sessionXp: session.sessionXp + scored.xpEarned,
            sessionPnl: Math.round((session.sessionPnl + trade.pnl) * 100) / 100,
            timeoutStreak: nextTimeoutStreak,
            afkPrompt,
            mistakes: scored.correct
              ? session.mistakes
              : [...session.mistakes, item],
          },
        });
      },

      dismissAfkPrompt: () => {
        const { session } = get();
        if (!session) return;
        set({
          session: {
            ...session,
            afkPrompt: false,
            timeoutStreak: 0,
          },
        });
      },

      submitConcept: (optionIndex) => {
        const { session, profile } = get();
        if (!session) return { correct: false, explanation: "" };
        const item = session.items[session.index];
        if (!item || item.kind !== "concept") {
          return { correct: false, explanation: "" };
        }
        const correct = optionIndex === item.question.correctIndex;
        const xp = correct ? 12 : 4;
        const cash = correct ? MARKET_CASH.conceptCorrect : 0;
        let nextProfile: UserProfile = {
          ...profile,
          xp: profile.xp + xp,
          coins: profile.coins + cash,
          skills: profile.skills.map((s) =>
            s.id === item.question.skill
              ? {
                  ...s,
                  xp: s.xp + (correct ? 12 : 4),
                  level: Math.floor((s.xp + (correct ? 12 : 4)) / 100) + 1,
                }
              : s,
          ),
        };
        nextProfile = applyStreak(nextProfile);
        nextProfile = syncProgression(nextProfile);

        set({
          profile: nextProfile,
          session: {
            ...session,
            sessionXp: session.sessionXp + xp,
            sessionMarketCash: session.sessionMarketCash + cash,
            sessionCorrect: session.sessionCorrect + (correct ? 1 : 0),
            sessionTotal: session.sessionTotal + 1,
            mistakes: correct
              ? session.mistakes
              : [...session.mistakes, item],
          },
        });

        return { correct, explanation: item.question.explanation };
      },

      advanceAfterResult: () => {
        const { session, profile } = get();
        if (!session) return;

        // Endless: append another scenario
        if (session.mode === "endless") {
          const bias = difficultyFromExperience(
            profile.onboarding?.experience ?? "basic",
          );
          const nextScenario = getScenariosForMode(
            "endless",
            1,
            bias,
            profile.onboarding?.interests,
          )[0];
          const items = [...session.items, scenarioItem(nextScenario)];
          const nextIndex = session.index + 1;
          set({
            session: {
              ...session,
              items,
              index: nextIndex,
              researchUsed: [],
              phase: "research",
              lastResult: null,
            },
          });
          return;
        }

        const nextIndex = session.index + 1;
        if (nextIndex >= session.items.length) {
          // Daily / events: review missed challenges before completion
          if (session.mistakes.length > 0) {
            set({
              session: {
                ...session,
                index: nextIndex,
                phase: "review-intro",
                lastResult: null,
                originalCorrect: session.sessionCorrect,
                originalTotal: session.sessionTotal,
                reviewQueue: shuffleItems(session.mistakes),
                reviewIndex: 0,
                reviewCorrect: 0,
                reviewTotal: 0,
                reviewXp: 0,
                reviewLastCorrect: null,
                reviewLastXp: 0,
                reviewExplainText: null,
              },
            });
            return;
          }

          finishLessonSession(set, get, session);
          return;
        }

        const nextItem = session.items[nextIndex];
        set({
          session: {
            ...session,
            index: nextIndex,
            researchUsed: [],
            lastResult: null,
            phase: nextItem.kind === "concept" ? "concept" : "research",
          },
        });
      },

      beginMistakeReview: () => {
        const { session } = get();
        if (!session || session.phase !== "review-intro") return;
        const queue =
          session.reviewQueue.length > 0
            ? session.reviewQueue
            : shuffleItems(session.mistakes);
        const first = queue[0];
        set({
          session: {
            ...session,
            reviewQueue: queue,
            reviewIndex: 0,
            researchUsed: [],
            lastResult: null,
            reviewLastCorrect: null,
            reviewLastXp: 0,
            reviewExplainText: null,
            phase: "review",
          },
        });
      },

      submitReviewPrediction: (direction, confidence, _stake, liveOutcome) => {
        const { session, profile } = get();
        if (!session || session.phase !== "review") return;
        const item = session.reviewQueue[session.reviewIndex];
        if (!item || item.kind !== "scenario") return;

        const scenario = liveOutcome
          ? {
              ...item.scenario,
              actualMovePercent: liveOutcome.actualMovePercent,
              correctDirection: liveOutcome.correctDirection,
            }
          : item.scenario;

        const scored = scorePrediction({
          scenario,
          direction,
          confidence,
          researchUsed: [],
        });

        // Review: quiet XP only — no Market Cash, no portfolio move
        const xpEarned = scored.correct
          ? Math.max(8, Math.round(scored.xpEarned * 0.4))
          : 0;

        const coachMessage = buildCoachMessage({
          scenario,
          direction,
          correct: scored.correct,
          researchUsed: [],
        });

        let nextProfile = { ...profile };
        if (scored.correct) {
          nextProfile = {
            ...profile,
            xp: profile.xp + xpEarned,
            correctPredictions: profile.correctPredictions + 1,
            totalPredictions: profile.totalPredictions + 1,
            skills: profile.skills.map((s) => {
              const gain = scored.skillGains[s.id]
                ? Math.round((scored.skillGains[s.id] ?? 0) * 0.4)
                : 0;
              if (!gain) return s;
              const xp = s.xp + gain;
              return { ...s, xp, level: Math.floor(xp / 100) + 1 };
            }),
          };
          nextProfile.level = levelFromXp(nextProfile.xp);
          nextProfile.rank = masterRankFromProfile(nextProfile);
        }

        set({
          profile: nextProfile,
          session: {
            ...session,
            phase: scored.correct ? "review-result" : "review-explain",
            reviewLastCorrect: scored.correct,
            reviewLastXp: xpEarned,
            reviewExplainText: scored.correct ? null : coachMessage,
            reviewCorrect: session.reviewCorrect + (scored.correct ? 1 : 0),
            reviewTotal: session.reviewTotal + 1,
            reviewXp: session.reviewXp + xpEarned,
            sessionXp: session.sessionXp + xpEarned,
            lastResult: {
              scenarioId: scenario.id,
              direction,
              confidence,
              correct: scored.correct,
              actualMovePercent: scenario.actualMovePercent,
              xpEarned,
              coinsEarned: 0,
              researchUsed: [],
              coachMessage,
              timestamp: new Date().toISOString(),
              pnl: 0,
              stake: 0,
              portfolioAfter: profile.portfolioValue,
            },
          },
        });
      },

      submitReviewConcept: (optionIndex) => {
        const { session, profile } = get();
        if (!session || session.phase !== "review") {
          return { correct: false, explanation: "" };
        }
        const item = session.reviewQueue[session.reviewIndex];
        if (!item || item.kind !== "concept") {
          return { correct: false, explanation: "" };
        }
        const correct = optionIndex === item.question.correctIndex;
        const xp = correct ? 8 : 0;
        let nextProfile = { ...profile };
        if (correct) {
          nextProfile = {
            ...profile,
            xp: profile.xp + xp,
            skills: profile.skills.map((s) =>
              s.id === item.question.skill
                ? {
                    ...s,
                    xp: s.xp + 6,
                    level: Math.floor((s.xp + 6) / 100) + 1,
                  }
                : s,
            ),
          };
          nextProfile = syncProgression(nextProfile);
        }

        set({
          profile: nextProfile,
          session: {
            ...session,
            phase: correct ? "review-result" : "review-explain",
            reviewLastCorrect: correct,
            reviewLastXp: xp,
            reviewExplainText: correct ? null : item.question.explanation,
            reviewCorrect: session.reviewCorrect + (correct ? 1 : 0),
            reviewTotal: session.reviewTotal + 1,
            reviewXp: session.reviewXp + xp,
            sessionXp: session.sessionXp + xp,
          },
        });

        return { correct, explanation: item.question.explanation };
      },

      advanceReview: () => {
        const { session } = get();
        if (!session) return;
        if (
          session.phase !== "review-result" &&
          session.phase !== "review-explain"
        ) {
          return;
        }
        const next = session.reviewIndex + 1;
        if (next >= session.reviewQueue.length) {
          finishLessonSession(set, get, {
            ...session,
            // Count review fixes toward "learned" feel on the board
            sessionCorrect:
              session.originalCorrect + session.reviewCorrect,
          });
          return;
        }
        set({
          session: {
            ...session,
            reviewIndex: next,
            researchUsed: [],
            lastResult: null,
            reviewLastCorrect: null,
            reviewLastXp: 0,
            reviewExplainText: null,
            phase: "review",
          },
        });
      },

      endSession: () => set({ session: null }),

      setNekoSkin: (skin) => {
        const { profile } = get();
        const unlocked = profile.unlockedNekoSkins?.length
          ? profile.unlockedNekoSkins
          : DEFAULT_UNLOCKED_NEKO;
        const nextSkin = (skin as string) === "purple" ? "classic" : skin;
        if (!unlocked.includes(nextSkin) && nextSkin !== "classic") return;
        set({ profile: { ...profile, nekoSkin: nextSkin } });
      },

      purchaseNekoSkin: (skin) => {
        const { profile } = get();
        const item = NEKO_SHOP.find((s) => s.id === skin);
        if (!item) return false;
        // Mythic / earn-only never purchasable
        if (item.rarity === "mythic" || item.shop === false) return false;
        const unlocked = new Set(
          profile.unlockedNekoSkins?.length
            ? profile.unlockedNekoSkins
            : DEFAULT_UNLOCKED_NEKO,
        );
        if (unlocked.has(skin)) {
          set({ profile: { ...profile, nekoSkin: skin } });
          return true;
        }
        if (item.price <= 0 || profile.coins < item.price) return false;
        unlocked.add(skin);
        set({
          profile: {
            ...profile,
            coins: profile.coins - item.price,
            unlockedNekoSkins: Array.from(unlocked),
            nekoSkin: skin,
          },
        });
        return true;
      },

      purchaseColorTheme: (theme) => {
        const { profile } = get();
        const item = getColorThemeItem(theme);
        if (item.rarity === "mythic" || item.shop === false) return false;
        const unlocked = new Set(
          profile.unlockedColorThemes?.length
            ? profile.unlockedColorThemes
            : DEFAULT_UNLOCKED_COLOR_THEMES,
        );
        if (unlocked.has(theme) || item.price === 0) {
          set({ profile: { ...profile, colorTheme: theme } });
          return true;
        }
        if (profile.coins < item.price) return false;
        unlocked.add(theme);
        set({
          profile: {
            ...profile,
            coins: profile.coins - item.price,
            unlockedColorThemes: Array.from(unlocked),
            colorTheme: theme,
          },
        });
        return true;
      },

      purchaseIdentity: (identityId) => {
        const { profile } = get();
        const item = identityById(identityId);
        if (!item || !item.shop || item.rarity === "mythic" || item.price <= 0) {
          return false;
        }
        const owned = new Set(profile.unlockedIdentityIds ?? []);
        if (owned.has(identityId)) return true;
        if (profile.coins < item.price) return false;
        owned.add(identityId);
        let next: UserProfile = {
          ...profile,
          coins: profile.coins - item.price,
          unlockedIdentityIds: Array.from(owned),
        };
        if (item.kind === "title") {
          next.unlockedTitles = Array.from(
            new Set([...(next.unlockedTitles ?? []), identityId]),
          );
          next.equippedTitle = identityId;
        } else if (item.kind === "frame") {
          next.unlockedFrames = Array.from(
            new Set([...(next.unlockedFrames ?? []), identityId]),
          );
          next.equippedFrame = identityId;
        } else if (item.kind === "victoryEffect") {
          next.unlockedVictoryEffects = Array.from(
            new Set([...(next.unlockedVictoryEffects ?? []), identityId]),
          );
          next.equippedVictoryEffect = identityId;
        } else if (item.kind === "cardBorder") {
          next.unlockedCardBorders = Array.from(
            new Set([...(next.unlockedCardBorders ?? []), identityId]),
          );
          next.equippedCardBorder = identityId;
        } else if (item.kind === "portfolioBadge") {
          next.unlockedPortfolioBadges = Array.from(
            new Set([...(next.unlockedPortfolioBadges ?? []), identityId]),
          );
          next.equippedPortfolioBadge = identityId;
        } else if (item.kind === "background") {
          next.unlockedBackgrounds = Array.from(
            new Set([...(next.unlockedBackgrounds ?? []), identityId]),
          );
          next.equippedBackground = identityId;
        }
        set({ profile: next });
        return true;
      },

      markAchievementsSeen: (ids) => {
        const { profile } = get();
        const seen = new Set(profile.seenAchievementToasts ?? []);
        for (const id of ids) seen.add(id);
        set({
          profile: {
            ...profile,
            seenAchievementToasts: Array.from(seen),
          },
        });
      },

      resetPortfolioSeason: () => {
        const { profile } = get();
        const month = profile.monthlyMonthKey;
        set({
          profile: {
            ...profile,
            portfolioValue: PORTFOLIO_START,
            portfolioPeak: PORTFOLIO_START,
            portfolioTrades: 0,
            largestWin: 0,
            largestLoss: 0,
            monthlyCorrect: 0,
            monthlyWinStreak: 0,
            monthlyBestWinStreak: 0,
            portfolioSeasonKey: month,
            portfolioSeasonStart: PORTFOLIO_START,
          },
        });
      },

      ensureMonthlyPortfolio: () => {
        const { profile } = get();
        const result = ensureMonthlyPortfolio(profile);
        if (result.didRollover || result.profile !== profile) {
          set({ profile: result.profile });
        }
      },

      clearPersonalBestToast: () => {
        const { profile } = get();
        if (!profile.personalBestToast) return;
        set({ profile: { ...profile, personalBestToast: null } });
      },

      clearMonthRolloverToast: () => {
        const { profile } = get();
        if (!profile.monthRolloverToast) return;
        set({ profile: { ...profile, monthRolloverToast: null } });
      },

      debugForceMonthKey: (fromMonthKey) => {
        const { profile } = get();
        const stamped = {
          ...profile,
          monthlyMonthKey: fromMonthKey,
          portfolioSeasonKey: fromMonthKey,
        };
        const result = ensureMonthlyPortfolio(stamped);
        set({ profile: result.profile });
      },

      updateProfile: (patch) => {
        const { profile } = get();
        set({
          profile: {
            ...profile,
            ...patch,
            displayName: patch.displayName?.trim() || profile.displayName,
          },
        });
      },

      setThemeMode: (mode) => {
        const { profile } = get();
        set({ profile: { ...profile, themeMode: mode } });
      },

      setColorTheme: (theme) => {
        const { profile } = get();
        if (!isColorThemeUnlocked(theme, profile.unlockedColorThemes)) return;
        set({ profile: { ...profile, colorTheme: theme } });
      },

      completeLesson: (lessonId, xpReward) => {
        const { profile } = get();
        if (profile.completedLessons?.includes(lessonId)) return;
        let next: UserProfile = {
          ...profile,
          completedLessons: [...(profile.completedLessons ?? []), lessonId],
          xp: profile.xp + xpReward,
          // Slower cash from learn path — daily is the big earner
          coins: profile.coins + Math.round(xpReward / 20),
        };
        next = applyStreak(next);
        next = addSeasonPoints(next, SEASON_POINTS.lessonComplete);
        next = refreshWorldProgress(next);
        next = syncProgression(next);
        next = applyAchievementUnlocks(next).profile;
        set({ profile: next });
      },
    }),
    {
      name: "marketmind-v2",
      partialize: (s) => ({ profile: s.profile }),
      merge: (persisted, current) => {
        const raw = (persisted as { profile?: Record<string, unknown> } | undefined)
          ?.profile;
        const legacyStripKeys = new Set([
          "league",
          "leaguePoints",
          "weeklyXp",
          "weekKey",
        ]);
        const p = raw
          ? (Object.fromEntries(
              Object.entries(raw).filter(([k]) => !legacyStripKeys.has(k)),
            ) as unknown as UserProfile)
          : undefined;
        const defaults = createDefaultProfile();
        const mergedBase: UserProfile = {
          ...defaults,
          ...p,
          completedLessons: p?.completedLessons ?? [],
          unlockedNekoSkins: (() => {
            const list = p?.unlockedNekoSkins ?? [];
            const next = new Set<string>(["classic", ...list]);
            next.delete("purple");
            return Array.from(next) as UserProfile["unlockedNekoSkins"];
          })(),
          unlockedColorThemes: (() => {
            const list = p?.unlockedColorThemes ?? [];
            const next = new Set(["ocean", ...list]);
            return Array.from(next) as UserProfile["unlockedColorThemes"];
          })(),
          nekoSkin:
            !p?.nekoSkin || (p.nekoSkin as string) === "purple"
              ? "classic"
              : (p.nekoSkin as NekoSkin),
          themeMode: p?.themeMode ?? "system",
          colorTheme: (() => {
            const theme = (p?.colorTheme ?? "ocean") as ColorTheme;
            const unlocked = new Set([
              "ocean",
              ...(p?.unlockedColorThemes ?? []),
            ]);
            return unlocked.has(theme) ? theme : "ocean";
          })(),
          onboarding: p?.onboarding
            ? {
                ...p.onboarding,
                interests: p.onboarding.interests ?? [],
              }
            : null,
          onboardingStarted: p?.onboardingStarted ?? false,
          onboardingDraft: p?.onboardingDraft ?? null,
          ...migratePortfolioToMonthly(p as Partial<UserProfile>),
          // Long-term progression fields (safe rehydrate)
          collectionProgress:
            (p?.collectionProgress as UserProfile["collectionProgress"]) ?? {},
          unlockedAchievements:
            (Array.isArray(p?.unlockedAchievements)
              ? p!.unlockedAchievements
              : []) as AchievementId[],
          seenAchievementToasts:
            (Array.isArray(p?.seenAchievementToasts)
              ? p!.seenAchievementToasts
              : []) as AchievementId[],
          highConvictionWins: p?.highConvictionWins ?? 0,
          worldUnlockDates: p?.worldUnlockDates ?? { "unit-1": new Date().toISOString() },
          worldCompletedDates: p?.worldCompletedDates ?? {},
          seasonId: p?.seasonId ?? CURRENT_SEASON.id,
          seasonPoints:
            p?.seasonId === CURRENT_SEASON.id ? (p?.seasonPoints ?? 0) : 0,
          equippedTitle: p?.equippedTitle ?? DEFAULT_TITLE,
          equippedFrame: p?.equippedFrame ?? DEFAULT_FRAME,
          equippedVictoryEffect: p?.equippedVictoryEffect ?? DEFAULT_VICTORY,
          equippedCardBorder: p?.equippedCardBorder ?? DEFAULT_CARD,
          equippedPortfolioBadge: p?.equippedPortfolioBadge ?? DEFAULT_BADGE,
          equippedBackground: p?.equippedBackground ?? DEFAULT_BACKGROUND,
          unlockedTitles: p?.unlockedTitles?.length
            ? p.unlockedTitles
            : [DEFAULT_TITLE],
          unlockedFrames: p?.unlockedFrames?.length
            ? p.unlockedFrames
            : [DEFAULT_FRAME],
          unlockedVictoryEffects: p?.unlockedVictoryEffects?.length
            ? p.unlockedVictoryEffects
            : [DEFAULT_VICTORY],
          unlockedCardBorders: p?.unlockedCardBorders?.length
            ? p.unlockedCardBorders
            : [DEFAULT_CARD],
          unlockedPortfolioBadges: p?.unlockedPortfolioBadges?.length
            ? p.unlockedPortfolioBadges
            : [DEFAULT_BADGE],
          unlockedBackgrounds: p?.unlockedBackgrounds?.length
            ? p.unlockedBackgrounds
            : [DEFAULT_BACKGROUND],
          unlockedIdentityIds: p?.unlockedIdentityIds?.length
            ? p.unlockedIdentityIds
            : defaults.unlockedIdentityIds,
          rank: migrateLegacyRank(p?.rank),
          // Recalculate level from progressive curve (XP preserved)
          xp: p?.xp ?? 0,
        };
        const synced = syncProgression(mergedBase);
        const monthly = ensureMonthlyPortfolio(synced);
        return {
          ...current,
          ...(persisted as object),
          profile: monthly.profile,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          const result = ensureMonthlyPortfolio(state.profile);
          state.profile = result.profile;
          state.setHydrated(true);
        }
      },
    },
  ),
);

export function goalsBias(goals: LearningGoal[] | undefined): string {
  if (!goals?.length) return "balanced practice";
  return goals.join(", ");
}
