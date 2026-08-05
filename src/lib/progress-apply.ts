import type {
  AchievementId,
  NekoSkin,
  UserProfile,
} from "./types";
import { pendingAchievementUnlocks } from "./achievements";
import { collectionsForTicker, COLLECTIONS } from "./collections";
import { identityById } from "./identity";
import {
  masterRankFromProfile,
  unitFullyComplete,
  worldUnlockStatus,
} from "./progression";
import { levelFromXp } from "./xp-curve";
import { ACADEMY_PATH } from "./lessons";
import { CURRENT_SEASON } from "./seasons";
import { SEASON_POINTS } from "./constants";

/** Recompute level + master rank. */
export function syncProgression(profile: UserProfile): UserProfile {
  const level = levelFromXp(profile.xp);
  const next = { ...profile, level };
  return { ...next, rank: masterRankFromProfile(next) };
}

/** Grant collection progress for a played ticker (idempotent). */
export function grantCollectionTickers(
  profile: UserProfile,
  ticker: string,
  sector?: string,
): UserProfile {
  const ids = collectionsForTicker(ticker, sector);
  if (!ids.length) return profile;
  const progress = { ...(profile.collectionProgress ?? {}) };
  let changed = false;
  for (const id of ids) {
    const col = COLLECTIONS.find((c) => c.id === id);
    if (!col) continue;
    const entry = col.entries.find(
      (e) => e.ticker.toUpperCase() === ticker.toUpperCase(),
    );
    if (!entry) continue;
    const have = new Set(progress[id] ?? []);
    if (!have.has(entry.ticker)) {
      have.add(entry.ticker);
      progress[id] = Array.from(have);
      changed = true;
    }
  }
  if (!changed) return profile;
  return { ...profile, collectionProgress: progress };
}

/** Apply newly met achievements (silent unless caller toasts). */
export function applyAchievementUnlocks(profile: UserProfile): {
  profile: UserProfile;
  newlyUnlocked: AchievementId[];
} {
  const pending = pendingAchievementUnlocks(profile);
  if (!pending.length) return { profile, newlyUnlocked: [] };

  let next: UserProfile = {
    ...profile,
    unlockedAchievements: [
      ...(profile.unlockedAchievements ?? []),
      ...pending.map((p) => p.id),
    ],
  };

  for (const ach of pending) {
    const r = ach.reward;
    if (r.marketCash) next.coins += r.marketCash;
    if (r.nekoSkin) {
      const skins = new Set(next.unlockedNekoSkins ?? ["classic"]);
      skins.add(r.nekoSkin);
      next.unlockedNekoSkins = Array.from(skins) as NekoSkin[];
    }
    if (r.identityId) {
      const item = identityById(r.identityId);
      const ids = new Set(next.unlockedIdentityIds ?? []);
      ids.add(r.identityId);
      next.unlockedIdentityIds = Array.from(ids);
      if (item) {
        if (item.kind === "title") {
          next.unlockedTitles = Array.from(
            new Set([...(next.unlockedTitles ?? []), r.identityId]),
          );
          if (!next.equippedTitle || next.equippedTitle === "title-rookie") {
            next.equippedTitle = r.identityId;
          }
        } else if (item.kind === "frame") {
          next.unlockedFrames = Array.from(
            new Set([...(next.unlockedFrames ?? []), r.identityId]),
          );
        } else if (item.kind === "victoryEffect") {
          next.unlockedVictoryEffects = Array.from(
            new Set([...(next.unlockedVictoryEffects ?? []), r.identityId]),
          );
          if (r.victoryEffectId) {
            /* handled below */
          }
        } else if (item.kind === "cardBorder") {
          next.unlockedCardBorders = Array.from(
            new Set([...(next.unlockedCardBorders ?? []), r.identityId]),
          );
        } else if (item.kind === "portfolioBadge") {
          next.unlockedPortfolioBadges = Array.from(
            new Set([...(next.unlockedPortfolioBadges ?? []), r.identityId]),
          );
        } else if (item.kind === "background") {
          next.unlockedBackgrounds = Array.from(
            new Set([...(next.unlockedBackgrounds ?? []), r.identityId]),
          );
        }
      }
    }
    if (r.victoryEffectId) {
      next.unlockedVictoryEffects = Array.from(
        new Set([
          ...(next.unlockedVictoryEffects ?? []),
          r.victoryEffectId,
        ]),
      );
      next.unlockedIdentityIds = Array.from(
        new Set([...(next.unlockedIdentityIds ?? []), r.victoryEffectId]),
      );
    }
  }

  // Collection completion cash/title (once)
  for (const col of COLLECTIONS) {
    const got = next.collectionProgress?.[col.id]?.length ?? 0;
    if (got < col.entries.length) continue;
    const marker = `collection-reward:${col.id}`;
    if ((next.unlockedIdentityIds ?? []).includes(marker)) continue;
    next.unlockedIdentityIds = [
      ...(next.unlockedIdentityIds ?? []),
      marker,
    ];
    if (col.reward.marketCash) next.coins += col.reward.marketCash;
    if (col.reward.identityId) {
      const id = col.reward.identityId;
      next.unlockedIdentityIds = [...next.unlockedIdentityIds, id];
      const item = identityById(id);
      if (item?.kind === "title") {
        next.unlockedTitles = Array.from(
          new Set([...(next.unlockedTitles ?? []), id]),
        );
      } else if (item?.kind === "frame") {
        next.unlockedFrames = Array.from(
          new Set([...(next.unlockedFrames ?? []), id]),
        );
      } else if (item?.kind === "portfolioBadge") {
        next.unlockedPortfolioBadges = Array.from(
          new Set([...(next.unlockedPortfolioBadges ?? []), id]),
        );
      }
    }
  }

  next = syncProgression(next);
  return { profile: next, newlyUnlocked: pending.map((p) => p.id) };
}

/** Mark world completion / unlock timestamps when lessons complete. */
export function refreshWorldProgress(profile: UserProfile): UserProfile {
  const completed = profile.completedLessons ?? [];
  const worldCompletedDates = { ...(profile.worldCompletedDates ?? {}) };
  const worldUnlockDates = { ...(profile.worldUnlockDates ?? {}) };
  const now = new Date().toISOString();

  for (const unit of ACADEMY_PATH) {
    if (
      unitFullyComplete(unit.id, completed) &&
      !worldCompletedDates[unit.id]
    ) {
      worldCompletedDates[unit.id] = now;
    }
  }

  // Stamp unlock date the first time a world becomes available
  for (const unit of ACADEMY_PATH) {
    if (worldUnlockDates[unit.id]) continue;
    const status = worldUnlockStatus(unit.id, {
      ...profile,
      worldCompletedDates,
      worldUnlockDates,
    });
    if (status.unlocked) worldUnlockDates[unit.id] = now;
  }

  return { ...profile, worldCompletedDates, worldUnlockDates };
}

export function addSeasonPoints(
  profile: UserProfile,
  points: number,
): UserProfile {
  if (points <= 0) return profile;
  const seasonId =
    profile.seasonId === CURRENT_SEASON.id
      ? profile.seasonId
      : CURRENT_SEASON.id;
  // Reset points if season rolled
  const base =
    profile.seasonId === CURRENT_SEASON.id ? (profile.seasonPoints ?? 0) : 0;
  return {
    ...profile,
    seasonId,
    seasonPoints: base + points,
  };
}

export function dailySeasonBonus(
  profile: UserProfile,
  perfect: boolean,
): UserProfile {
  let pts = SEASON_POINTS.dailyComplete;
  if (perfect) pts += SEASON_POINTS.dailyPerfect;
  return addSeasonPoints(profile, pts);
}
