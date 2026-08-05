import type {
  Confidence,
  DailyGoalMinutes,
  ExperienceLevel,
  InterestCategory,
  MasterRank,
  NekoSkin,
  ResearchType,
  SkillId,
  SkillProgress,
  UserProfile,
  CosmeticRarity,
} from "./types";
import {
  DEFAULT_BADGE,
  DEFAULT_BACKGROUND,
  DEFAULT_CARD,
  DEFAULT_FRAME,
  DEFAULT_TITLE,
  DEFAULT_VICTORY,
} from "./identity";
import { CURRENT_SEASON } from "./seasons";
import {
  levelFromXp,
  xpProgressInLevel as xpProgressFromCurve,
  MAX_LEVEL,
  LEVEL_100_COPY,
} from "./xp-curve";
import type { MonthlyPersonalBests } from "./types";

export { levelFromXp, MAX_LEVEL, LEVEL_100_COPY };

export const APP_NAME = "MarketMind";
export const APP_TAGLINE = "Trade history. Build your edge.";

/**
 * @deprecated Master ranks use level/portfolio/accuracy gates via `masterRankFromProfile`.
 * Kept as XP milestones for soft guidance in UI copy only.
 */
export const RANK_THRESHOLDS: { rank: MasterRank; xp: number }[] = [
  { rank: "Novice Trader", xp: 0 },
  { rank: "Retail Investor", xp: 2_500 },
  { rank: "Market Analyst", xp: 12_000 },
  { rank: "Portfolio Manager", xp: 35_000 },
  { rank: "Fund Manager", xp: 80_000 },
  { rank: "Hedge Fund", xp: 150_000 },
  { rank: "Market Wizard", xp: 280_000 },
  { rank: "Wall Street Legend", xp: 450_000 },
  { rank: "Oracle", xp: 700_000 },
];

/** @deprecated Flat curve removed — progressive curve lives in progression.ts */
export const XP_PER_LEVEL = 200;

export const CONFIDENCE_MULTIPLIER: Record<Confidence, number> = {
  low: 0.75,
  medium: 1,
  high: 1.5,
};

/** Virtual practice capital every player starts with. Never real money. */
export const PORTFOLIO_START = 10_000;

/** Calendar month key for the monthly portfolio competition. */
export function monthKeyFromDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/**
 * @deprecated Monthly competition uses calendar month keys (`yyyy-MM`).
 * Kept so older call sites still compile during migration.
 */
export const PORTFOLIO_SEASON_KEY = monthKeyFromDate();

/** Month-end Market Cash tiers (final portfolio → reward). */
export const MONTHLY_CASH_TIERS = [
  { min: 20_000, cash: 5_000, label: "Double Up", cosmetic: true },
  { min: 15_000, cash: 2_500, label: "Hot Streak", cosmetic: false },
  { min: 12_000, cash: 1_000, label: "Solid Month", cosmetic: false },
  { min: 10_000, cash: 500, label: "Steady", cosmetic: false },
] as const;

export function emptyPersonalBests(): MonthlyPersonalBests {
  return {
    highestPortfolio: PORTFOLIO_START,
    highestPortfolioMonth: null,
    highestSingleTrade: 0,
    longestWinStreak: 0,
    highestWinRate: 0,
    highestWinRateMonth: null,
    mostProfitable: 0,
    mostProfitableMonth: null,
  };
}

/** Stake choices shown before locking a prediction. */
export const STAKE_OPTIONS = [250, 500, 1000, 2500] as const;

/** Share of the virtual account committed per call, by conviction. (legacy) */
export const POSITION_SIZE: Record<Confidence, number> = {
  low: 0.05,
  medium: 0.12,
  high: 0.25,
};

/** A move smaller than this counts as a correct "no trade" call. */
export const NEUTRAL_BAND_PERCENT = 3;

/** Market Cash (cosmetic currency) — never buys gameplay advantages. */
export const MARKET_CASH_LABEL = "Market Cash";

/** Player-facing label for XP. */
export const EXPERIENCE_LABEL = "XP";

/**
 * Milestone Market Cash — daily is the big earner.
 * Per-trade cash stays at 0; concept crumbs stay tiny.
 */
export const MARKET_CASH = {
  lessonComplete: 80,
  perfectLesson: 200,
  /** Daily Market Challenge — primary cash sink funding for cosmetics */
  dailyChallenge: 800,
  streakBonusPerDay: 8,
  streakBonusCap: 120,
  levelUp: 150,
  historicalEvent: 100,
  conceptCorrect: 4,
} as const;

/** Season points awarded on daily wrap. */
export const SEASON_POINTS = {
  dailyComplete: 40,
  dailyPerfect: 25,
  predictionCorrect: 2,
  lessonComplete: 5,
} as const;

export type NekoShopItem = {
  id: NekoSkin;
  label: string;
  blurb: string;
  price: number;
  rarity: CosmeticRarity;
  /** If false, never appears in rotating shop (earn/event only). */
  shop?: boolean;
};

/**
 * Cosmetic shop — rarity-priced.
 * Common 500–2k · Rare 5–10k · Epic 25–50k · Legendary 100k+ · Mythic earn-only.
 */
export const NEKO_SHOP: NekoShopItem[] = [
  {
    id: "classic",
    label: "Classic Neko",
    blurb: "The original",
    price: 0,
    rarity: "common",
  },
  {
    id: "cream",
    label: "Cream Neko",
    blurb: "Warm latte fur",
    price: 800,
    rarity: "common",
  },
  {
    id: "sky",
    label: "Sky Neko",
    blurb: "Soft pastel blue",
    price: 1_200,
    rarity: "common",
  },
  {
    id: "inky",
    label: "Inky Neko",
    blurb: "Charcoal with a purple tint",
    price: 7_500,
    rarity: "rare",
  },
  {
    id: "potato",
    label: "Potato Neko",
    blurb: "Freckled potato brown",
    price: 9_000,
    rarity: "rare",
  },
  {
    id: "tabby",
    label: "Tabby Neko",
    blurb: "Orange stripes + white muzzle",
    price: 9_500,
    rarity: "rare",
  },
  {
    id: "night-sky",
    label: "Night Sky Neko",
    blurb: "Navy fur, stars, and a moon",
    price: 40_000,
    rarity: "epic",
  },
  {
    id: "blossom",
    label: "Blossom Neko",
    blurb: "Spring Tape season look",
    price: 0,
    rarity: "epic",
    shop: false,
  },
  {
    id: "aurora",
    label: "Aurora Neko",
    blurb: "Boss Hunter exclusive",
    price: 0,
    rarity: "legendary",
    shop: false,
  },
  {
    id: "oracle-glow",
    label: "Oracle Glow Neko",
    blurb: "Level 100 mythic — earn only",
    price: 0,
    rarity: "mythic",
    shop: false,
  },
];

export const DEFAULT_UNLOCKED_NEKO: NekoSkin[] = ["classic"];

export const RESEARCH_COST: Record<ResearchType, number> = {
  overview: 0.1,
  timeline: 0.2,
  financials: 0.2,
  "ai-summary": 0.25,
};

export const RESEARCH_LABELS: Record<
  ResearchType,
  { title: string; costLabel: string; description: string }
> = {
  overview: {
    title: "Company Story",
    costLabel: "−10% reward",
    description: "What they do, big moments, competitors",
  },
  timeline: {
    title: "Market Timeline",
    costLabel: "−20% reward",
    description: "Rises, crashes, and important dates",
  },
  financials: {
    title: "Number Clues",
    costLabel: "−20% reward",
    description: "Revenue, earnings, debt, valuation",
  },
  "ai-summary": {
    title: "Ask Neko",
    costLabel: "−25% reward",
    description: "Neko explains what matters most",
  },
};

export const SKILL_META: Record<SkillId, { label: string; color: string }> = {
  technical: { label: "Technical Analysis", color: "#2563EB" },
  fundamental: { label: "Fundamental Analysis", color: "#22C55E" },
  risk: { label: "Risk Management", color: "#F59E0B" },
  psychology: { label: "Market Psychology", color: "#EF4444" },
  research: { label: "Company Research", color: "#0EA5E9" },
  news: { label: "News Analysis", color: "#6366F1" },
  patterns: { label: "Pattern Recognition", color: "#14B8A6" },
};

export const DAILY_TIME_OPTIONS: {
  value: DailyGoalMinutes;
  label: string;
  challenges: number;
}[] = [
  { value: 2, label: "2 minutes", challenges: 3 },
  { value: 5, label: "5 minutes", challenges: 8 },
  { value: 10, label: "10 minutes", challenges: 12 },
  { value: 15, label: "15 minutes", challenges: 16 },
  { value: 30, label: "30 minutes", challenges: 24 },
];

export const EXPERIENCE_OPTIONS: {
  value: ExperienceLevel;
  label: string;
  hint: string;
}[] = [
  {
    value: "beginner",
    label: "Complete beginner",
    hint: "Start with the essentials",
  },
  {
    value: "basic",
    label: "Know basic investing concepts",
    hint: "Charts, earnings, and risk",
  },
  {
    value: "invested",
    label: "Have invested before",
    hint: "Sharpen real-world intuition",
  },
  {
    value: "advanced",
    label: "Advanced investor",
    hint: "High-signal historical scenarios",
  },
];

export const GOAL_OPTIONS = [
  { value: "stock-basics" as const, label: "Learn stock basics" },
  { value: "charts" as const, label: "Understand charts" },
  { value: "company-analysis" as const, label: "Learn company analysis" },
  { value: "decisions" as const, label: "Improve investing decisions" },
  { value: "trader" as const, label: "Become a better trader" },
];

export const INTEREST_CATEGORIES: {
  id: InterestCategory;
  icon: string;
  title: string;
  description: string;
  /** Preferred tickers when matching scenarios */
  tickers: string[];
  /** Loose text match against sector / industry / company / overview */
  keywords: string[];
}[] = [
  {
    id: "popular-stocks",
    icon: "📈",
    title: "Popular Stocks",
    description:
      "Apple, NVIDIA, AMD, Tesla, Microsoft and other well-known companies.",
    tickers: ["AAPL", "NVDA", "TSLA", "MSFT", "META", "AMZN", "NFLX"],
    keywords: ["technology", "consumer", "semiconductor", "software"],
  },
  {
    id: "technology",
    icon: "💻",
    title: "Technology",
    description:
      "Semiconductors, AI, cloud computing and software companies.",
    tickers: ["NVDA", "AAPL", "MSFT", "META", "ZM", "AMZN"],
    keywords: [
      "technology",
      "semiconductor",
      "software",
      "cloud",
      "ai",
      "communication",
    ],
  },
  {
    id: "dividend",
    icon: "💰",
    title: "Dividend Investing",
    description:
      "Companies that pay regular dividends and generate passive income.",
    tickers: ["COST", "JPM", "MSFT"],
    keywords: ["staples", "dividend", "consumer staples", "banking", "retail"],
  },
  {
    id: "etfs",
    icon: "📊",
    title: "ETFs",
    description: "Learn broad-market investing through exchange traded funds.",
    tickers: ["AAPL", "MSFT", "NVDA", "AMZN", "JPM", "COST"],
    keywords: ["technology", "financials", "consumer", "broad"],
  },
  {
    id: "growth",
    icon: "🚀",
    title: "Growth Stocks",
    description: "Fast-growing companies with high upside potential.",
    tickers: ["TSLA", "NVDA", "NFLX", "META", "ZM", "AMZN"],
    keywords: ["growth", "streaming", "electric", "semiconductor", "social"],
  },
  {
    id: "banking",
    icon: "🏦",
    title: "Banking & Finance",
    description: "Banks, payment companies and financial services.",
    tickers: ["JPM", "LEH", "COIN"],
    keywords: ["financials", "banking", "investment banking", "crypto exchange"],
  },
  {
    id: "energy",
    icon: "⚡",
    title: "Energy",
    description: "Oil, gas, renewable energy and utilities.",
    tickers: ["TSLA"],
    keywords: ["energy", "oil", "gas", "utility", "renewable", "battery", "automotive"],
  },
  {
    id: "healthcare",
    icon: "🏥",
    title: "Healthcare",
    description: "Pharmaceuticals, biotech and medical companies.",
    tickers: [],
    keywords: ["health", "pharma", "biotech", "medical", "care"],
  },
  {
    id: "consumer",
    icon: "🛒",
    title: "Consumer Brands",
    description:
      "Nike, Costco, Coca-Cola, McDonald's and other household brands.",
    tickers: ["COST", "AMZN", "NFLX", "AAPL", "TSLA"],
    keywords: ["consumer", "retail", "staples", "discretionary", "membership"],
  },
  {
    id: "real-estate",
    icon: "🏠",
    title: "Real Estate",
    description: "REITs and real estate investing.",
    tickers: [],
    keywords: ["real estate", "reit", "property", "housing"],
  },
  {
    id: "crypto",
    icon: "🪙",
    title: "Cryptocurrency",
    description: "Bitcoin, Ethereum and blockchain projects.",
    tickers: ["COIN"],
    keywords: ["crypto", "bitcoin", "ethereum", "blockchain", "exchange"],
  },
  {
    id: "global",
    icon: "🌎",
    title: "Global Markets",
    description: "International companies and foreign exchanges.",
    tickers: ["TSLA", "NVDA", "AAPL", "MSFT"],
    keywords: ["global", "international", "foreign", "china", "europe"],
  },
  {
    id: "beginner-mix",
    icon: "🎯",
    title: "Beginner Mix",
    description: "A balanced mix from every category.",
    tickers: [],
    keywords: [],
  },
];

export function createDefaultSkills(): SkillProgress[] {
  return (Object.keys(SKILL_META) as SkillId[]).map((id) => ({
    id,
    label: SKILL_META[id].label,
    xp: 0,
    level: 1,
  }));
}

export function createDefaultProfile(): UserProfile {
  return {
    displayName: "Investor",
    onboarded: false,
    onboardingStarted: false,
    onboarding: null,
    onboardingDraft: null,
    xp: 0,
    level: 1,
    coins: 50,
    streak: 0,
    longestStreak: 0,
    lastPlayDate: null,
    rank: "Novice Trader",
    skills: createDefaultSkills(),
    totalPredictions: 0,
    correctPredictions: 0,
    portfolioValue: PORTFOLIO_START,
    portfolioPeak: PORTFOLIO_START,
    portfolioTrades: 0,
    largestWin: 0,
    largestLoss: 0,
    portfolioSeasonKey: monthKeyFromDate(),
    portfolioSeasonStart: PORTFOLIO_START,
    monthlyMonthKey: monthKeyFromDate(),
    monthlyCorrect: 0,
    monthlyWinStreak: 0,
    monthlyBestWinStreak: 0,
    monthlyHistory: [],
    personalBests: emptyPersonalBests(),
    personalBestToast: null,
    monthRolloverToast: null,
    dailyCompletedDate: null,
    favoriteSectors: {},
    recentResults: [],
    nekoSkin: "classic",
    completedLessons: [],
    unlockedNekoSkins: ["classic"],
    unlockedColorThemes: ["ocean"],
    themeMode: "system",
    colorTheme: "ocean",
    collectionProgress: {},
    unlockedAchievements: [],
    seenAchievementToasts: [],
    highConvictionWins: 0,
    worldUnlockDates: { "unit-1": new Date().toISOString() },
    worldCompletedDates: {},
    seasonId: CURRENT_SEASON.id,
    seasonPoints: 0,
    equippedTitle: DEFAULT_TITLE,
    equippedFrame: DEFAULT_FRAME,
    equippedVictoryEffect: DEFAULT_VICTORY,
    equippedCardBorder: DEFAULT_CARD,
    equippedPortfolioBadge: DEFAULT_BADGE,
    equippedBackground: DEFAULT_BACKGROUND,
    unlockedTitles: [DEFAULT_TITLE],
    unlockedFrames: [DEFAULT_FRAME],
    unlockedVictoryEffects: [DEFAULT_VICTORY],
    unlockedCardBorders: [DEFAULT_CARD],
    unlockedPortfolioBadges: [DEFAULT_BADGE],
    unlockedBackgrounds: [DEFAULT_BACKGROUND],
    unlockedIdentityIds: [
      DEFAULT_TITLE,
      DEFAULT_FRAME,
      DEFAULT_VICTORY,
      DEFAULT_CARD,
      DEFAULT_BADGE,
      DEFAULT_BACKGROUND,
    ],
  };
}

/** Map legacy investor-rank strings onto master ranks. */
export function migrateLegacyRank(raw: unknown): MasterRank {
  const map: Record<string, MasterRank> = {
    "Beginner Investor": "Novice Trader",
    "Retail Investor": "Retail Investor",
    Analyst: "Market Analyst",
    "Portfolio Manager": "Portfolio Manager",
    "Hedge Fund Manager": "Hedge Fund",
    "Market Expert": "Market Wizard",
    "Legendary Investor": "Wall Street Legend",
    "Novice Trader": "Novice Trader",
    "Market Analyst": "Market Analyst",
    "Fund Manager": "Fund Manager",
    "Hedge Fund": "Hedge Fund",
    "Market Wizard": "Market Wizard",
    "Wall Street Legend": "Wall Street Legend",
    Oracle: "Oracle",
  };
  if (typeof raw === "string" && map[raw]) return map[raw];
  return "Novice Trader";
}

/**
 * Soft XP→rank fallback for old call sites. Prefer `masterRankFromProfile`.
 */
export function rankFromXp(xp: number): MasterRank {
  let current: MasterRank = "Novice Trader";
  for (const row of RANK_THRESHOLDS) {
    if (xp >= row.xp) current = row.rank;
  }
  return current;
}

export function xpProgressInLevel(xp: number): {
  current: number;
  needed: number;
  pct: number;
  atCap?: boolean;
} {
  return xpProgressFromCurve(xp);
}

export function skillPct(skill: SkillProgress): number {
  const cap = 1000;
  return Math.min(100, Math.round((skill.xp / cap) * 100));
}

