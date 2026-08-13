import type {
  AchievementDef,
  AchievementId,
  CosmeticRarity,
  UserProfile,
} from "./types";
import { COLLECTIONS } from "./collections";
import { ACADEMY_PATH } from "./lessons";

function unitFullyComplete(
  unitId: string,
  completedLessons: string[],
): boolean {
  const unit = ACADEMY_PATH.find((u) => u.id === unitId);
  if (!unit) return false;
  const done = new Set(completedLessons);
  return unit.lessons.every((l) => done.has(l.id));
}

/**
 * Long-term achievements — exclusive cosmetics/titles only.
 * No spammy session toasts; check on milestone boundaries.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "predict-500",
    title: "Chart Marathon",
    description: "Predict 500 charts",
    rarity: "epic",
    reward: { title: "Chart Marathoner", identityId: "title-chart-marathoner", marketCash: 10_000 },
  },
  {
    id: "portfolio-50k",
    title: "Fifty Grand Desk",
    description: "Grow your portfolio to $50,000",
    rarity: "legendary",
    reward: { title: "Fifty Grand", identityId: "frame-fifty-grand", marketCash: 15_000 },
  },
  {
    id: "tech-collection",
    title: "Tech Complete",
    description: "Complete the Technology collection",
    rarity: "epic",
    reward: { title: "Tech Scout", identityId: "title-tech-scout", marketCash: 5_000 },
  },
  {
    id: "streak-30",
    title: "Month of Fire",
    description: "Reach a 30-day streak",
    rarity: "epic",
    reward: { title: "Streak Keeper", identityId: "badge-streak-keeper", marketCash: 8_000 },
  },
  {
    id: "high-conviction-100",
    title: "Conviction King",
    description: "Win 100 high-conviction trades",
    rarity: "legendary",
    reward: {
      title: "Conviction King",
      identityId: "title-conviction-king",
      victoryEffectId: "fx-golden-tape",
      marketCash: 20_000,
    },
  },
  {
    id: "all-bosses",
    title: "Boss Hunter",
    description: "Defeat every Historical Boss lesson",
    rarity: "legendary",
    reward: {
      title: "Boss Hunter",
      identityId: "frame-boss-hunter",
      nekoSkin: "aurora",
      marketCash: 25_000,
    },
  },
  {
    id: "level-100",
    title: "Century Club",
    description: "Reach level 100",
    rarity: "mythic",
    reward: {
      title: "Century Club",
      identityId: "title-century-club",
      nekoSkin: "oracle-glow",
      marketCash: 50_000,
    },
  },
  {
    id: "all-worlds",
    title: "World Traveler",
    description: "Clear every Learn world",
    rarity: "legendary",
    reward: {
      title: "World Traveler",
      identityId: "badge-world-traveler",
      marketCash: 20_000,
    },
  },
  {
    id: "season-finisher",
    title: "Season Finisher",
    description: "Earn 2,000 season points in one season",
    rarity: "epic",
    reward: {
      title: "Season Finisher",
      identityId: "badge-season-finisher",
      marketCash: 12_000,
    },
  },
  {
    id: "accuracy-ace",
    title: "Accuracy Ace",
    description: "Hit 60% accuracy over 200+ calls",
    rarity: "epic",
    reward: {
      title: "Accuracy Ace",
      identityId: "card-accuracy-ace",
      marketCash: 10_000,
    },
  },
];

const BOSS_LESSON_IDS = ["l3-boss", "l8-practice", "l10-finale"];

export function isAchievementMet(
  id: AchievementId,
  profile: UserProfile,
): boolean {
  switch (id) {
    case "predict-500":
      return profile.totalPredictions >= 500;
    case "portfolio-50k":
      return profile.portfolioPeak >= 50_000 || profile.portfolioValue >= 50_000;
    case "tech-collection": {
      const tech = COLLECTIONS.find((c) => c.id === "technology");
      const got = profile.collectionProgress?.technology?.length ?? 0;
      return !!tech && got >= tech.entries.length;
    }
    case "streak-30":
      return profile.longestStreak >= 30 || profile.streak >= 30;
    case "high-conviction-100":
      return (profile.highConvictionWins ?? 0) >= 100;
    case "all-bosses":
      return BOSS_LESSON_IDS.every((id) =>
        (profile.completedLessons ?? []).includes(id),
      );
    case "level-100":
      return profile.level >= 100;
    case "all-worlds":
      return ACADEMY_PATH.every((u) =>
        unitFullyComplete(u.id, profile.completedLessons ?? []),
      );
    case "season-finisher":
      return (profile.seasonPoints ?? 0) >= 2_000;
    case "accuracy-ace":
      return (
        profile.totalPredictions >= 200 &&
        profile.correctPredictions / profile.totalPredictions >= 0.6
      );
    default:
      return false;
  }
}

export function pendingAchievementUnlocks(
  profile: UserProfile,
): AchievementDef[] {
  const have = new Set(profile.unlockedAchievements ?? []);
  return ACHIEVEMENTS.filter(
    (a) => !have.has(a.id) && isAchievementMet(a.id, profile),
  );
}

export function rarityOfAchievement(id: AchievementId): CosmeticRarity {
  return ACHIEVEMENTS.find((a) => a.id === id)?.rarity ?? "common";
}
