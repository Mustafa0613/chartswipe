export type DailyGoalMinutes = 2 | 5 | 10 | 15 | 30;

export type ExperienceLevel =
  | "beginner"
  | "basic"
  | "invested"
  | "advanced";

export type LearningGoal =
  | "stock-basics"
  | "charts"
  | "company-analysis"
  | "decisions"
  | "trader";

export type InterestCategory =
  | "popular-stocks"
  | "technology"
  | "dividend"
  | "etfs"
  | "growth"
  | "banking"
  | "energy"
  | "healthcare"
  | "consumer"
  | "real-estate"
  | "crypto"
  | "global"
  | "beginner-mix";

/** Long-term trader identity — slow prestige ladder. */
export type MasterRank =
  | "Novice Trader"
  | "Retail Investor"
  | "Market Analyst"
  | "Portfolio Manager"
  | "Fund Manager"
  | "Hedge Fund"
  | "Market Wizard"
  | "Wall Street Legend"
  | "Oracle";

/** @deprecated Use MasterRank — kept for migration aliases. */
export type InvestorRank = MasterRank;

export type CosmeticRarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic";

export type SkillId =
  | "technical"
  | "fundamental"
  | "risk"
  | "psychology"
  | "research"
  | "news"
  | "patterns";

/** "neutral" is a deliberate no-trade call — correct when the move stays small. */
export type PredictionDirection = "up" | "down" | "neutral";
export type Confidence = "low" | "medium" | "high";
/** Virtual dollars committed from the practice portfolio on a call. */
export type StakeAmount = 250 | 500 | 1000 | 2500;

export type ResearchType =
  | "overview"
  | "timeline"
  | "financials"
  | "ai-summary";

export type NekoSkin =
  | "classic"
  | "cream"
  | "sky"
  | "inky"
  | "potato"
  | "tabby"
  | "night-sky"
  /** Season / achievement earn-only skins (visual fallback to classic until art ships). */
  | "aurora"
  | "oracle-glow"
  | "blossom";

/** Appearance mode */
export type ThemeMode = "light" | "dark" | "system";

/** Accent / color theme packs */
export type ColorTheme =
  | "ocean"
  | "cherry"
  | "mint"
  | "sunset"
  | "violet"
  | "slate"
  | "aurora";

export type GameMode = "daily" | "endless" | "events";

export type CollectionId =
  | "technology"
  | "healthcare"
  | "banking"
  | "energy"
  | "crypto"
  | "dividend"
  | "etfs"
  | "international";

export type AchievementId =
  | "predict-500"
  | "portfolio-50k"
  | "tech-collection"
  | "streak-30"
  | "high-conviction-100"
  | "all-bosses"
  | "level-100"
  | "all-worlds"
  | "season-finisher"
  | "accuracy-ace";

export type IdentityKind =
  | "title"
  | "frame"
  | "victoryEffect"
  | "cardBorder"
  | "portfolioBadge"
  | "background";

export type ProfileTitleId = string;
export type ProfileFrameId = string;
export type VictoryEffectId = string;
export type CardBorderId = string;
export type PortfolioBadgeId = string;
export type BackgroundId = string;

export type IdentityItem = {
  id: string;
  kind: IdentityKind;
  label: string;
  rarity: CosmeticRarity;
  price: number;
  shop: boolean;
  blurb: string;
};

export type AchievementDef = {
  id: AchievementId;
  title: string;
  description: string;
  rarity: CosmeticRarity;
  reward: {
    title?: string;
    identityId?: string;
    victoryEffectId?: string;
    nekoSkin?: NekoSkin;
    marketCash?: number;
  };
};

export type SeasonCosmetic = {
  id: string;
  kind: "neko" | "frame" | "title" | "victoryEffect" | "background";
  label: string;
  rarity: CosmeticRarity;
  seasonPointsCost: number;
};

export type SeasonConfig = {
  id: string;
  name: string;
  endsAt: string;
  weeks: number;
  blurb: string;
  backgroundId: string;
  cosmetics: SeasonCosmetic[];
  limitedAchievements: AchievementId[];
  specialBossIds: string[];
};

export type NextGoalKind =
  | "daily"
  | "rank"
  | "world"
  | "collection"
  | "achievement"
  | "season"
  | "cosmetic"
  | "portfolio"
  | "title";

export type NextGoal = {
  kind: NextGoalKind;
  title: string;
  detail: string;
  href: string;
};

export interface ChartPoint {
  date: string;
  price: number;
}

export interface FinancialSnapshot {
  revenueGrowth?: string;
  earnings?: string;
  debt?: string;
  margins?: string;
  valuation?: string;
  peRatio?: string;
}

export interface TimelineEvent {
  year: string;
  title: string;
  detail: string;
}

export interface Scenario {
  id: string;
  company: string;
  ticker: string;
  industry: string;
  logoEmoji: string;
  logoDomain: string;
  logoUrl?: string;
  historicalDate: string;
  priceAtMoment: number;
  marketCap: string;
  sector: string;
  chartBefore: ChartPoint[];
  chartAfter: ChartPoint[];
  actualMovePercent: number;
  correctDirection: PredictionDirection;
  financials: FinancialSnapshot;
  overview: string;
  competitors: string[];
  timeline: TimelineEvent[];
  newsAtTime: string[];
  aiSummary: string;
  outcomeExplanation: string;
  concepts: string[];
  skills: SkillId[];
  eventTag?: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface ConceptQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  skill: SkillId;
  /** 1 = brand-new beginner … 5 = expert */
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface OnboardingAnswers {
  dailyMinutes: DailyGoalMinutes;
  experience: ExperienceLevel;
  goals: LearningGoal[];
  /** Topics the player is excited to learn — drives scenario personalization */
  interests: InterestCategory[];
}

/** In-progress onboarding (after welcome, before complete). */
export interface OnboardingDraft {
  step: number;
  dailyMinutes: DailyGoalMinutes;
  experience: ExperienceLevel;
  goals: LearningGoal[];
  interests: InterestCategory[];
  name: string;
}

export interface SkillProgress {
  id: SkillId;
  label: string;
  xp: number;
  level: number;
}

export interface PredictionResult {
  scenarioId: string;
  direction: PredictionDirection;
  confidence: Confidence;
  correct: boolean;
  actualMovePercent: number;
  xpEarned: number;
  coinsEarned: number;
  researchUsed: ResearchType[];
  coachMessage: string;
  timestamp: string;
  /** Virtual portfolio profit/loss for this call, in dollars. */
  pnl: number;
  /** Virtual capital committed, in dollars. */
  stake: number;
  /** Portfolio balance after this settlement. */
  portfolioAfter: number;
  /** True when the round clock expired before a call. */
  timedOut?: boolean;
}

/** One finished calendar month of the monthly portfolio competition. */
export interface MonthlyArchiveEntry {
  /** e.g. "2026-08" */
  monthKey: string;
  finalPortfolio: number;
  trades: number;
  correctTrades: number;
  /** 0–100 */
  winRate: number;
  bestTrade: number;
  worstTrade: number;
  longestWinStreak: number;
  marketCashAwarded: number;
  /** Identity id if a cosmetic was granted (e.g. Month Champ frame). */
  cosmeticAwarded: string | null;
  /** Percentile among the player's own months (honest local framing). */
  localPercentile: number | null;
  /** e.g. "Best of your months" / "Top 25% of your months" */
  rankLabel: string;
}

export interface MonthlyPersonalBests {
  highestPortfolio: number;
  highestPortfolioMonth: string | null;
  highestSingleTrade: number;
  longestWinStreak: number;
  /** 0–100; only updated for months with enough trades. */
  highestWinRate: number;
  highestWinRateMonth: string | null;
  /** Final − $10k start. */
  mostProfitable: number;
  mostProfitableMonth: string | null;
}

export type MonthlyRewardResult = {
  marketCash: number;
  cosmeticId: string | null;
  tierLabel: string;
};

export interface UserProfile {
  displayName: string;
  onboarded: boolean;
  /** True after welcome CTA — skips welcome on later visits until reset. */
  onboardingStarted: boolean;
  onboarding: OnboardingAnswers | null;
  /** Partial answers + step while onboarding is in progress. */
  onboardingDraft: OnboardingDraft | null;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  longestStreak: number;
  lastPlayDate: string | null;
  /** Master trader rank (prestige identity). */
  rank: MasterRank;
  skills: SkillProgress[];
  totalPredictions: number;
  correctPredictions: number;
  /**
   * Virtual monthly portfolio — never real money, never spendable
   * in the cosmetic shop. Separate from Market Cash (`coins`).
   * Resets to $10,000 each calendar month.
   */
  portfolioValue: number;
  /** Peak balance within the current month. */
  portfolioPeak: number;
  /** Trades settled this month (stake > 0). */
  portfolioTrades: number;
  /** Best single-trade gain this month (virtual $). */
  largestWin: number;
  /** Worst single-trade loss this month (virtual $, stored as negative). */
  largestLoss: number;
  /**
   * @deprecated Synced to `monthlyMonthKey` — kept for older saves.
   */
  portfolioSeasonKey: string;
  /** Always $10,000 for the monthly competition. */
  portfolioSeasonStart: number;
  /** Active calendar month, e.g. "2026-08". */
  monthlyMonthKey: string;
  /** Correct trades this month. */
  monthlyCorrect: number;
  /** Current consecutive correct trades this month. */
  monthlyWinStreak: number;
  /** Best win streak reached this month. */
  monthlyBestWinStreak: number;
  /** Archived finished months (newest first). */
  monthlyHistory: MonthlyArchiveEntry[];
  /** Career personal bests across months. */
  personalBests: MonthlyPersonalBests;
  /** Short in-app toast when a live personal best is hit. */
  personalBestToast: string | null;
  /** Short toast after month rollover rewards. */
  monthRolloverToast: string | null;
  dailyCompletedDate: string | null;
  favoriteSectors: Record<string, number>;
  recentResults: PredictionResult[];
  nekoSkin: NekoSkin;
  completedLessons: string[];
  unlockedNekoSkins: NekoSkin[];
  /** Color accent packs the player has unlocked with Market Cash. */
  unlockedColorThemes: ColorTheme[];
  themeMode: ThemeMode;
  colorTheme: ColorTheme;

  // ——— Long-term progression (safe defaults on rehydrate) ———
  /** collectionId → list of collected tickers */
  collectionProgress: Record<string, string[]>;
  unlockedAchievements: AchievementId[];
  /** Seen unlock ids — suppress repeat toasts */
  seenAchievementToasts: AchievementId[];
  highConvictionWins: number;
  /** unitId → ISO when world became available */
  worldUnlockDates: Record<string, string>;
  /** unitId → ISO when world fully cleared */
  worldCompletedDates: Record<string, string>;
  /** Active live-ops season id */
  seasonId: string;
  seasonPoints: number;
  /** Equipped identity */
  equippedTitle: ProfileTitleId;
  equippedFrame: ProfileFrameId;
  equippedVictoryEffect: VictoryEffectId;
  equippedCardBorder: CardBorderId;
  equippedPortfolioBadge: PortfolioBadgeId;
  equippedBackground: BackgroundId;
  unlockedTitles: ProfileTitleId[];
  unlockedFrames: ProfileFrameId[];
  unlockedVictoryEffects: VictoryEffectId[];
  unlockedCardBorders: CardBorderId[];
  unlockedPortfolioBadges: PortfolioBadgeId[];
  unlockedBackgrounds: BackgroundId[];
  /** Identity item ids unlocked via shop/earn */
  unlockedIdentityIds: string[];
}
