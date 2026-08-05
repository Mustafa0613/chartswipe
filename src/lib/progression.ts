import type {
  CosmeticRarity,
  MasterRank,
  NextGoal,
  UserProfile,
} from "./types";
import { ACADEMY_PATH } from "./lessons";
import { COLLECTIONS } from "./collections";
import { ACHIEVEMENTS } from "./achievements";
import { CURRENT_SEASON } from "./seasons";
import { NEKO_SHOP } from "./constants";
import { COLOR_THEME_SHOP } from "./theme";
import { IDENTITY_CATALOG } from "./identity";
import {
  levelFromXp,
  xpProgressInLevel,
  xpToNextLevel,
  totalXpForLevel,
  MAX_LEVEL,
  LEVEL_100_COPY,
} from "./xp-curve";

export {
  levelFromXp,
  xpProgressInLevel,
  xpToNextLevel,
  totalXpForLevel,
  MAX_LEVEL,
  LEVEL_100_COPY,
};

export type MasterRankDef = {
  rank: MasterRank;
  /** Minimum player level */
  minLevel: number;
  /** Optional portfolio floor (virtual $) */
  minPortfolio?: number;
  /** Optional minimum lifetime predictions */
  minPredictions?: number;
  /** Optional accuracy floor (0–100), needs enough sample */
  minAccuracy?: number;
  /** Predictions required before accuracy gate applies */
  accuracySample?: number;
};

export const MASTER_RANKS: MasterRankDef[] = [
  { rank: "Novice Trader", minLevel: 1 },
  { rank: "Retail Investor", minLevel: 5, minPredictions: 25 },
  { rank: "Market Analyst", minLevel: 15, minAccuracy: 45, accuracySample: 40 },
  {
    rank: "Portfolio Manager",
    minLevel: 25,
    minPortfolio: 18_000,
  },
  {
    rank: "Fund Manager",
    minLevel: 40,
    minPortfolio: 30_000,
    minPredictions: 150,
  },
  {
    rank: "Hedge Fund",
    minLevel: 55,
    minPortfolio: 40_000,
    minPredictions: 250,
    minAccuracy: 50,
    accuracySample: 100,
  },
  {
    rank: "Market Wizard",
    minLevel: 70,
    minPortfolio: 55_000,
    minPredictions: 400,
  },
  {
    rank: "Wall Street Legend",
    minLevel: 85,
    minPredictions: 600,
    minAccuracy: 52,
    accuracySample: 200,
  },
  {
    rank: "Oracle",
    minLevel: 100,
    minPredictions: 800,
    minPortfolio: 75_000,
  },
];

export function accuracyOf(profile: UserProfile): number {
  if (profile.totalPredictions <= 0) return 0;
  return Math.round(
    (profile.correctPredictions / profile.totalPredictions) * 100,
  );
}

export function qualifiesForRank(
  profile: UserProfile,
  def: MasterRankDef,
): boolean {
  if (profile.level < def.minLevel) return false;
  if (def.minPortfolio != null && profile.portfolioValue < def.minPortfolio) {
    return false;
  }
  if (
    def.minPredictions != null &&
    profile.totalPredictions < def.minPredictions
  ) {
    return false;
  }
  if (def.minAccuracy != null) {
    const sample = def.accuracySample ?? 40;
    if (profile.totalPredictions < sample) return false;
    if (accuracyOf(profile) < def.minAccuracy) return false;
  }
  return true;
}

export function masterRankFromProfile(profile: UserProfile): MasterRank {
  let current: MasterRank = "Novice Trader";
  for (const def of MASTER_RANKS) {
    if (qualifiesForRank(profile, def)) current = def.rank;
  }
  return current;
}

export function nextMasterRank(
  profile: UserProfile,
): MasterRankDef | null {
  const current = masterRankFromProfile(profile);
  const idx = MASTER_RANKS.findIndex((r) => r.rank === current);
  return MASTER_RANKS[idx + 1] ?? null;
}

/** Kid-friendly short rank label for chips. */
export function shortRankLabel(rank: MasterRank): string {
  return rank
    .replace(" Trader", "")
    .replace(" Investor", "")
    .replace(" Manager", "")
    .replace("Wall Street ", "")
    .replace("Market ", "");
}

export const RARITY_ORDER: CosmeticRarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythic",
];

export const RARITY_LABEL: Record<CosmeticRarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythic",
};

export const RARITY_COLOR: Record<CosmeticRarity, string> = {
  common: "#64748B",
  rare: "#2563EB",
  epic: "#7C3AED",
  legendary: "#D97706",
  mythic: "#DB2777",
};

/** Market Cash band guidance (shop pricing). Mythic = earn-only. */
export const RARITY_PRICE_BAND: Record<
  CosmeticRarity,
  { min: number; max: number; shop: boolean }
> = {
  common: { min: 500, max: 2_000, shop: true },
  rare: { min: 5_000, max: 10_000, shop: true },
  epic: { min: 25_000, max: 50_000, shop: true },
  legendary: { min: 100_000, max: 250_000, shop: true },
  mythic: { min: 0, max: 0, shop: false },
};

export type WorldGate = {
  minLevel: number;
  minPortfolio?: number;
  /** Hours after previous world fully cleared before this opens */
  cooldownHours?: number;
  /** Fraction of any collection that must be collected (0–1) */
  minCollectionPct?: number;
};

/** Gates so players don't unlock multiple worlds in one sitting. */
export const WORLD_GATES: Record<string, WorldGate> = {
  "unit-1": { minLevel: 1 },
  "unit-2": { minLevel: 3, cooldownHours: 12 },
  "unit-3": { minLevel: 6, cooldownHours: 18 },
  "unit-4": { minLevel: 10, minPortfolio: 11_000, cooldownHours: 20 },
  "unit-5": { minLevel: 15, cooldownHours: 24 },
  "unit-6": { minLevel: 22, minPortfolio: 14_000, cooldownHours: 24 },
  "unit-7": { minLevel: 30, cooldownHours: 30 },
  "unit-8": { minLevel: 40, minPortfolio: 20_000, cooldownHours: 36 },
  "unit-9": { minLevel: 52, cooldownHours: 40 },
  "unit-10": {
    minLevel: 65,
    minPortfolio: 28_000,
    cooldownHours: 48,
    minCollectionPct: 0.25,
  },
};

export function unitFullyComplete(
  unitId: string,
  completedLessons: string[],
): boolean {
  const unit = ACADEMY_PATH.find((u) => u.id === unitId);
  if (!unit) return false;
  const done = new Set(completedLessons);
  return unit.lessons.every((l) => done.has(l.id));
}

export function bestCollectionProgress(profile: UserProfile): number {
  const progress = profile.collectionProgress ?? {};
  let best = 0;
  for (const col of COLLECTIONS) {
    const got = progress[col.id]?.length ?? 0;
    best = Math.max(best, got / Math.max(1, col.entries.length));
  }
  return best;
}

export function worldUnlockStatus(
  unitId: string,
  profile: UserProfile,
  now = Date.now(),
): { unlocked: boolean; reason?: string } {
  const gate = WORLD_GATES[unitId] ?? { minLevel: 1 };
  const idx = ACADEMY_PATH.findIndex((u) => u.id === unitId);
  if (idx < 0) return { unlocked: false, reason: "Unknown world" };

  // Prior world must be fully cleared (except first)
  if (idx > 0) {
    const prev = ACADEMY_PATH[idx - 1];
    if (!unitFullyComplete(prev.id, profile.completedLessons ?? [])) {
      return { unlocked: false, reason: `Finish ${prev.title} first` };
    }
  }

  if (profile.level < gate.minLevel) {
    return { unlocked: false, reason: `Reach level ${gate.minLevel}` };
  }
  if (gate.minPortfolio != null && profile.portfolioValue < gate.minPortfolio) {
    return {
      unlocked: false,
      reason: `Grow portfolio to $${gate.minPortfolio.toLocaleString()}`,
    };
  }
  if (
    gate.minCollectionPct != null &&
    bestCollectionProgress(profile) < gate.minCollectionPct
  ) {
    return {
      unlocked: false,
      reason: "Collect more companies in a collection",
    };
  }

  if (gate.cooldownHours != null && idx > 0) {
    const unlockedAt = profile.worldUnlockDates?.[unitId];
    const prevId = ACADEMY_PATH[idx - 1]?.id;
    const prevDoneAt = prevId
      ? profile.worldCompletedDates?.[prevId]
      : undefined;
    // If never marked unlocked, gate by prior world completion time
    const anchor = unlockedAt ?? prevDoneAt;
    if (anchor) {
      const readyAt =
        new Date(anchor).getTime() + gate.cooldownHours * 3600_000;
      if (now < readyAt) {
        const hoursLeft = Math.ceil((readyAt - now) / 3600_000);
        return {
          unlocked: false,
          reason: `Opens in ~${hoursLeft}h`,
        };
      }
    }
  }

  return { unlocked: true };
}

/** Stable daily hash for shop rotation. */
export function dayHash(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export type ShopListing = {
  kind: "neko" | "theme" | "identity";
  id: string;
  label: string;
  price: number;
  rarity: CosmeticRarity;
  featured: boolean;
};

/**
 * Rotating shop: always shows commons + a few featured.
 * Rares appear most days; epics weekly-ish; legendaries rarely; mythic never.
 */
export function rotatingShopInventory(dayKey: string): ShopListing[] {
  const h = dayHash(dayKey);
  const listings: ShopListing[] = [];

  for (const skin of NEKO_SHOP) {
    if (skin.rarity === "mythic") continue;
    if (skin.price === 0) {
      listings.push({
        kind: "neko",
        id: skin.id,
        label: skin.label,
        price: 0,
        rarity: skin.rarity,
        featured: false,
      });
      continue;
    }
    const show =
      skin.rarity === "common" ||
      (skin.rarity === "rare" && h % 2 === skin.id.charCodeAt(0) % 2) ||
      (skin.rarity === "epic" && h % 5 === skin.id.length % 5) ||
      (skin.rarity === "legendary" && h % 11 === 3);
    if (show) {
      listings.push({
        kind: "neko",
        id: skin.id,
        label: skin.label,
        price: skin.price,
        rarity: skin.rarity,
        featured: skin.rarity !== "common" && h % 7 === skin.id.length % 7,
      });
    }
  }

  for (const theme of COLOR_THEME_SHOP) {
    if (theme.rarity === "mythic") continue;
    if (theme.price === 0) {
      listings.push({
        kind: "theme",
        id: theme.id,
        label: theme.label,
        price: 0,
        rarity: theme.rarity,
        featured: false,
      });
      continue;
    }
    const show =
      theme.rarity === "common" ||
      (theme.rarity === "rare" && (h + 1) % 2 === theme.id.charCodeAt(0) % 2) ||
      (theme.rarity === "epic" && (h + 2) % 4 === theme.id.length % 4) ||
      (theme.rarity === "legendary" && h % 13 === 5);
    if (show) {
      listings.push({
        kind: "theme",
        id: theme.id,
        label: theme.label,
        price: theme.price,
        rarity: theme.rarity,
        featured: theme.rarity !== "common" && (h + 3) % 5 === 1,
      });
    }
  }

  // Identity cosmetics that are shop-buyable
  for (const item of IDENTITY_CATALOG) {
    if (!item.shop || item.rarity === "mythic" || item.price <= 0) continue;
    const show =
      item.rarity === "common" ||
      (item.rarity === "rare" && h % 3 !== 0) ||
      (item.rarity === "epic" && h % 6 === item.id.length % 6) ||
      (item.rarity === "legendary" && h % 17 === 7);
    if (show) {
      listings.push({
        kind: "identity",
        id: item.id,
        label: item.label,
        price: item.price,
        rarity: item.rarity,
        featured: item.rarity === "epic" || item.rarity === "legendary",
      });
    }
  }

  return listings;
}

/** Pick one meaningful next goal — never leave the player feeling finished. */
export function pickNextGoal(profile: UserProfile): NextGoal {
  // Daily first if not done
  const today = new Date().toISOString().slice(0, 10);
  if (profile.dailyCompletedDate !== today) {
    return {
      kind: "daily",
      title: "Daily Market Challenge",
      detail: "Big XP, Market Cash, and season points",
      href: "/play/daily",
    };
  }

  // Next master rank
  const nextRank = nextMasterRank(profile);
  if (nextRank) {
    const bits: string[] = [`Level ${nextRank.minLevel}`];
    if (nextRank.minPortfolio)
      bits.push(`$${nextRank.minPortfolio.toLocaleString()} portfolio`);
    if (nextRank.minPredictions)
      bits.push(`${nextRank.minPredictions} calls`);
    return {
      kind: "rank",
      title: nextRank.rank,
      detail: bits.join(" · "),
      href: "/profile",
    };
  }

  // Next locked world
  for (const unit of ACADEMY_PATH) {
    const status = worldUnlockStatus(unit.id, profile);
    if (!status.unlocked) {
      return {
        kind: "world",
        title: unit.title,
        detail: status.reason ?? "Keep playing to unlock",
        href: "/learn",
      };
    }
    if (!unitFullyComplete(unit.id, profile.completedLessons ?? [])) {
      return {
        kind: "world",
        title: `Continue ${unit.title}`,
        detail: "Clear the next lesson",
        href: "/learn",
      };
    }
  }

  // Incomplete collection with lowest progress
  let bestCol: { id: string; title: string; got: number; total: number } | null =
    null;
  for (const col of COLLECTIONS) {
    const got = profile.collectionProgress?.[col.id]?.length ?? 0;
    if (got >= col.entries.length) continue;
    if (!bestCol || got / col.entries.length < bestCol.got / bestCol.total) {
      bestCol = {
        id: col.id,
        title: col.title,
        got,
        total: col.entries.length,
      };
    }
  }
  if (bestCol) {
    return {
      kind: "collection",
      title: bestCol.title,
      detail: `${bestCol.got}/${bestCol.total} collected`,
      href: "/profile",
    };
  }

  // Incomplete achievement
  const unlocked = new Set(profile.unlockedAchievements ?? []);
  const nextAch = ACHIEVEMENTS.find((a) => !unlocked.has(a.id));
  if (nextAch) {
    return {
      kind: "achievement",
      title: nextAch.title,
      detail: nextAch.description,
      href: "/profile",
    };
  }

  // Season
  if (CURRENT_SEASON) {
    return {
      kind: "season",
      title: CURRENT_SEASON.name,
      detail: `${profile.seasonPoints ?? 0} season points`,
      href: "/play/daily",
    };
  }

  // Cosmetic savings goal
  const affordable = [...NEKO_SHOP, ...COLOR_THEME_SHOP.map((t) => ({
    id: t.id,
    label: t.label,
    price: t.price,
    rarity: t.rarity,
  }))].find(
    (c) =>
      c.price > 0 &&
      c.rarity !== "mythic" &&
      c.price > (profile.coins ?? 0),
  );
  if (affordable) {
    return {
      kind: "cosmetic",
      title: affordable.label,
      detail: `Save ${(affordable.price - profile.coins).toLocaleString()} Market Cash`,
      href: "/settings",
    };
  }

  return {
    kind: "portfolio",
    title: "Beat last month",
    detail: "Grow your monthly portfolio",
    href: "/portfolio",
  };
}
