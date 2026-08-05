import { differenceInCalendarDays, endOfMonth, format } from "date-fns";
import {
  emptyPersonalBests,
  monthKeyFromDate,
  PORTFOLIO_START,
} from "./constants";
import { identityById } from "./identity";
import type {
  MonthlyArchiveEntry,
  MonthlyPersonalBests,
  MonthlyRewardResult,
  UserProfile,
} from "./types";

/** Exclusive frame unlocked at $20k+ month finish. Permanent once earned. */
export const MONTHLY_CHAMP_FRAME_ID = "frame-monthly-champ";

/** Market Cash for a $20k+ finish (plus the exclusive frame). */
export const MONTHLY_ELITE_CASH = 5_000;

export function currentMonthKey(now: Date = new Date()): string {
  return monthKeyFromDate(now);
}

export { emptyPersonalBests };

export function daysRemainingInMonth(now: Date = new Date()): number {
  const end = endOfMonth(now);
  return Math.max(0, differenceInCalendarDays(end, now));
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  if (!y || !m) return monthKey;
  const d = new Date(y, m - 1, 1);
  return format(d, "MMM yyyy");
}

/**
 * Month-end Market Cash (never negative). Bad months still get a fresh $10k —
 * they just earn $0 cash.
 *
 * $20k+ → exclusive Month Champ frame + 5,000 Market Cash.
 */
export function rewardForFinalPortfolio(
  finalPortfolio: number,
): MonthlyRewardResult {
  if (finalPortfolio >= 20_000) {
    return {
      marketCash: MONTHLY_ELITE_CASH,
      cosmeticId: MONTHLY_CHAMP_FRAME_ID,
      tierLabel: "Double Up",
    };
  }
  if (finalPortfolio >= 15_000) {
    return { marketCash: 2_500, cosmeticId: null, tierLabel: "Hot Streak" };
  }
  if (finalPortfolio >= 12_000) {
    return { marketCash: 1_000, cosmeticId: null, tierLabel: "Solid Month" };
  }
  if (finalPortfolio >= 10_000) {
    return { marketCash: 500, cosmeticId: null, tierLabel: "Steady" };
  }
  return { marketCash: 0, cosmeticId: null, tierLabel: "Fresh Start" };
}

/** Honest local rank among the player's own archived months. */
export function localRankLabel(
  finalPortfolio: number,
  history: MonthlyArchiveEntry[],
): { localPercentile: number | null; rankLabel: string } {
  if (history.length === 0) {
    return { localPercentile: null, rankLabel: "First finish" };
  }
  const better = history.filter((h) => h.finalPortfolio > finalPortfolio).length;
  const percentile = Math.max(
    1,
    Math.round(((better + 1) / (history.length + 1)) * 100),
  );
  if (better === 0) {
    return { localPercentile: percentile, rankLabel: "Best of your months" };
  }
  return {
    localPercentile: percentile,
    rankLabel: `Top ${percentile}% of your months`,
  };
}

function grantCosmetic(profile: UserProfile, cosmeticId: string): UserProfile {
  const item = identityById(cosmeticId);
  const ids = new Set(profile.unlockedIdentityIds ?? []);
  if (ids.has(cosmeticId)) return profile;
  ids.add(cosmeticId);
  let next: UserProfile = {
    ...profile,
    unlockedIdentityIds: Array.from(ids),
  };
  if (item?.kind === "frame") {
    next.unlockedFrames = Array.from(
      new Set([...(next.unlockedFrames ?? []), cosmeticId]),
    );
    next.equippedFrame = cosmeticId;
  } else if (item?.kind === "portfolioBadge") {
    next.unlockedPortfolioBadges = Array.from(
      new Set([...(next.unlockedPortfolioBadges ?? []), cosmeticId]),
    );
    next.equippedPortfolioBadge = cosmeticId;
  } else if (item?.kind === "title") {
    next.unlockedTitles = Array.from(
      new Set([...(next.unlockedTitles ?? []), cosmeticId]),
    );
    next.equippedTitle = cosmeticId;
  }
  return next;
}

function buildArchiveEntry(
  profile: UserProfile,
  monthKey: string,
  reward: MonthlyRewardResult,
  priorHistory: MonthlyArchiveEntry[],
): MonthlyArchiveEntry {
  const trades = profile.portfolioTrades ?? 0;
  const correct = profile.monthlyCorrect ?? 0;
  const winRate =
    trades === 0 ? 0 : Math.round((correct / trades) * 100);
  const { localPercentile, rankLabel } = localRankLabel(
    profile.portfolioValue,
    priorHistory,
  );
  return {
    monthKey,
    finalPortfolio: Math.round(profile.portfolioValue),
    trades,
    correctTrades: correct,
    winRate,
    bestTrade: profile.largestWin ?? 0,
    worstTrade: profile.largestLoss ?? 0,
    longestWinStreak: profile.monthlyBestWinStreak ?? 0,
    marketCashAwarded: reward.marketCash,
    cosmeticAwarded: reward.cosmeticId,
    localPercentile,
    rankLabel,
  };
}

function updateBestsFromArchive(
  bests: MonthlyPersonalBests,
  entry: MonthlyArchiveEntry,
): MonthlyPersonalBests {
  const profit = entry.finalPortfolio - PORTFOLIO_START;
  let next = { ...bests };

  if (entry.finalPortfolio >= next.highestPortfolio) {
    next.highestPortfolio = entry.finalPortfolio;
    next.highestPortfolioMonth = entry.monthKey;
  }
  if (entry.bestTrade > next.highestSingleTrade) {
    next.highestSingleTrade = entry.bestTrade;
  }
  if (entry.longestWinStreak > next.longestWinStreak) {
    next.longestWinStreak = entry.longestWinStreak;
  }
  if (
    entry.trades >= 5 &&
    entry.winRate >= next.highestWinRate
  ) {
    next.highestWinRate = entry.winRate;
    next.highestWinRateMonth = entry.monthKey;
  }
  if (profit >= next.mostProfitable) {
    next.mostProfitable = profit;
    next.mostProfitableMonth = entry.monthKey;
  }
  return next;
}

/** Live in-month personal-best bumps (portfolio / single trade / streak). */
export function applyLivePersonalBests(
  profile: UserProfile,
): { profile: UserProfile; toast: string | null } {
  const bests = { ...(profile.personalBests ?? emptyPersonalBests()) };
  let toast: string | null = null;
  const month = profile.monthlyMonthKey || currentMonthKey();

  if (profile.portfolioValue > bests.highestPortfolio) {
    bests.highestPortfolio = Math.round(profile.portfolioValue);
    bests.highestPortfolioMonth = month;
    toast = "New Personal Best!";
  }
  if ((profile.largestWin ?? 0) > bests.highestSingleTrade) {
    bests.highestSingleTrade = profile.largestWin;
    toast = toast ?? "New best trade!";
  }
  if ((profile.monthlyBestWinStreak ?? 0) > bests.longestWinStreak) {
    bests.longestWinStreak = profile.monthlyBestWinStreak;
    toast = toast ?? "New win streak best!";
  }

  return {
    profile: { ...profile, personalBests: bests },
    toast,
  };
}

function resetMonthFields(
  profile: UserProfile,
  monthKey: string,
): UserProfile {
  return {
    ...profile,
    monthlyMonthKey: monthKey,
    portfolioSeasonKey: monthKey,
    portfolioSeasonStart: PORTFOLIO_START,
    portfolioValue: PORTFOLIO_START,
    portfolioPeak: PORTFOLIO_START,
    portfolioTrades: 0,
    largestWin: 0,
    largestLoss: 0,
    monthlyCorrect: 0,
    monthlyWinStreak: 0,
    monthlyBestWinStreak: 0,
  };
}

export type EnsureMonthlyResult = {
  profile: UserProfile;
  didRollover: boolean;
  archived: MonthlyArchiveEntry | null;
};

/**
 * On hydrate / before play: if the calendar month changed, archive the prior
 * month, award Market Cash (never punish), unlock cosmetics, and reset to $10k.
 */
export function ensureMonthlyPortfolio(
  profile: UserProfile,
  now: Date = new Date(),
): EnsureMonthlyResult {
  const target = currentMonthKey(now);
  const current = profile.monthlyMonthKey || target;

  if (current === target) {
    return {
      profile: {
        ...profile,
        monthlyMonthKey: target,
        portfolioSeasonKey: target,
        portfolioSeasonStart: profile.portfolioSeasonStart || PORTFOLIO_START,
        personalBests: profile.personalBests ?? emptyPersonalBests(),
        monthlyHistory: profile.monthlyHistory ?? [],
        monthlyCorrect: profile.monthlyCorrect ?? 0,
        monthlyWinStreak: profile.monthlyWinStreak ?? 0,
        monthlyBestWinStreak: profile.monthlyBestWinStreak ?? 0,
      },
      didRollover: false,
      archived: null,
    };
  }

  const priorHistory = profile.monthlyHistory ?? [];
  const reward = rewardForFinalPortfolio(profile.portfolioValue);
  const entry = buildArchiveEntry(profile, current, reward, priorHistory);

  let next: UserProfile = {
    ...profile,
    coins: profile.coins + reward.marketCash,
    monthlyHistory: [entry, ...priorHistory].slice(0, 36),
    personalBests: updateBestsFromArchive(
      profile.personalBests ?? emptyPersonalBests(),
      entry,
    ),
    monthRolloverToast: buildRolloverToast(entry, reward),
  };

  if (reward.cosmeticId) {
    next = grantCosmetic(next, reward.cosmeticId);
  }

  next = resetMonthFields(next, target);

  return { profile: next, didRollover: true, archived: entry };
}

function buildRolloverToast(
  entry: MonthlyArchiveEntry,
  reward: MonthlyRewardResult,
): string {
  const cash =
    reward.marketCash > 0
      ? `+${reward.marketCash.toLocaleString()} Market Cash`
      : "Fresh $10k";
  const cosmetic = reward.cosmeticId ? " · Month Champ frame!" : "";
  return `${formatMonthLabel(entry.monthKey)} done · ${cash}${cosmetic}`;
}

/** Goal copy: how much more to beat last month / personal best. */
export function monthlyGoalGap(profile: UserProfile): {
  kind: "last-month" | "personal-best" | "none";
  need: number;
  target: number;
  label: string;
} {
  const balance = profile.portfolioValue;
  const last = profile.monthlyHistory?.[0];
  const pb = profile.personalBests?.highestPortfolio ?? PORTFOLIO_START;

  if (last && balance < last.finalPortfolio) {
    const need = Math.ceil(last.finalPortfolio - balance);
    return {
      kind: "last-month",
      need,
      target: last.finalPortfolio,
      label: `Need +$${need.toLocaleString()} to beat last month`,
    };
  }
  if (balance < pb) {
    const need = Math.ceil(pb - balance);
    return {
      kind: "personal-best",
      need,
      target: pb,
      label: `Need +$${need.toLocaleString()} to beat your best`,
    };
  }
  if (balance > PORTFOLIO_START && balance >= pb) {
    return {
      kind: "none",
      need: 0,
      target: pb,
      label: "New Personal Best!",
    };
  }
  return {
    kind: "none",
    need: 0,
    target: last?.finalPortfolio ?? pb,
    label: "Grow your month",
  };
}

/**
 * Migrate legacy season portfolio fields into the monthly model.
 * Does not archive on first migrate — current balance continues as this month.
 */
export function migratePortfolioToMonthly(
  raw: Partial<UserProfile> | Record<string, unknown> | undefined,
  now: Date = new Date(),
): Pick<
  UserProfile,
  | "monthlyMonthKey"
  | "portfolioSeasonKey"
  | "portfolioSeasonStart"
  | "monthlyCorrect"
  | "monthlyWinStreak"
  | "monthlyBestWinStreak"
  | "monthlyHistory"
  | "personalBests"
  | "personalBestToast"
  | "monthRolloverToast"
  | "portfolioValue"
  | "portfolioPeak"
  | "portfolioTrades"
  | "largestWin"
  | "largestLoss"
> {
  const month = currentMonthKey(now);
  const p = (raw ?? {}) as Partial<UserProfile> & {
    portfolioBalance?: number;
  };

  const existingMonth =
    typeof p.monthlyMonthKey === "string" && /^\d{4}-\d{2}$/.test(p.monthlyMonthKey)
      ? p.monthlyMonthKey
      : typeof p.portfolioSeasonKey === "string" &&
          /^\d{4}-\d{2}$/.test(p.portfolioSeasonKey)
        ? p.portfolioSeasonKey
        : month;

  const balance =
    typeof p.portfolioValue === "number"
      ? p.portfolioValue
      : typeof p.portfolioBalance === "number"
        ? p.portfolioBalance
        : PORTFOLIO_START;

  const bests = p.personalBests ?? emptyPersonalBests();
  if (
    bests.highestPortfolio < balance &&
    existingMonth === month
  ) {
    bests.highestPortfolio = Math.round(balance);
    bests.highestPortfolioMonth = month;
  }
  if ((p.largestWin ?? 0) > bests.highestSingleTrade) {
    bests.highestSingleTrade = p.largestWin ?? 0;
  }

  return {
    monthlyMonthKey: existingMonth,
    portfolioSeasonKey: existingMonth,
    portfolioSeasonStart: PORTFOLIO_START,
    portfolioValue: balance,
    portfolioPeak: Math.max(p.portfolioPeak ?? PORTFOLIO_START, balance),
    portfolioTrades: p.portfolioTrades ?? 0,
    largestWin: p.largestWin ?? 0,
    largestLoss: p.largestLoss ?? 0,
    monthlyCorrect: p.monthlyCorrect ?? 0,
    monthlyWinStreak: p.monthlyWinStreak ?? 0,
    monthlyBestWinStreak: p.monthlyBestWinStreak ?? 0,
    monthlyHistory: Array.isArray(p.monthlyHistory) ? p.monthlyHistory : [],
    personalBests: bests,
    personalBestToast: p.personalBestToast ?? null,
    monthRolloverToast: p.monthRolloverToast ?? null,
  };
}
