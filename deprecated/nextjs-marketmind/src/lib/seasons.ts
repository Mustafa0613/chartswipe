import type { SeasonConfig } from "./types";

/**
 * Season MVP — 8–12 week cycles.
 * Cosmetics earned stay permanent; points reset each season.
 */
export const CURRENT_SEASON: SeasonConfig = {
  id: "season-spring-tape",
  name: "Spring Tape",
  /** ISO date — end of season */
  endsAt: "2026-10-26",
  weeks: 12,
  blurb: "Chase season points on Daily Challenge. Earn exclusive looks!",
  backgroundId: "bg-spring-tape",
  cosmetics: [
    {
      id: "neko-blossom",
      kind: "neko",
      label: "Blossom Neko",
      rarity: "epic",
      seasonPointsCost: 800,
    },
    {
      id: "frame-spring-tape",
      kind: "frame",
      label: "Spring Tape Frame",
      rarity: "rare",
      seasonPointsCost: 400,
    },
    {
      id: "title-tape-runner",
      kind: "title",
      label: "Tape Runner",
      rarity: "epic",
      seasonPointsCost: 1_200,
    },
    {
      id: "fx-petal-burst",
      kind: "victoryEffect",
      label: "Petal Burst",
      rarity: "legendary",
      seasonPointsCost: 2_000,
    },
  ],
  limitedAchievements: ["season-finisher"],
  specialBossIds: ["l3-boss"],
};

/** Lightweight seasonal board (local / mock) — not the old leagues product. */
export function seasonLeaderboardMock(
  yourPoints: number,
  displayName: string,
): { name: string; points: number; you?: boolean }[] {
  const ghosts = [
    { name: "Chart Pup", points: 1840 },
    { name: "Tape Kitten", points: 1520 },
    { name: "Bull Cub", points: 990 },
    { name: "Candle Fox", points: 720 },
    { name: "Dip Duck", points: 410 },
  ];
  const you = { name: displayName || "You", points: yourPoints, you: true };
  return [...ghosts, you].sort((a, b) => b.points - a.points).slice(0, 8);
}

export function seasonDaysLeft(now = new Date()): number {
  const end = new Date(CURRENT_SEASON.endsAt).getTime();
  return Math.max(0, Math.ceil((end - now.getTime()) / 86_400_000));
}
