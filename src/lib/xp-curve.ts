/** Soft prestige target — reaching this is a major milestone. */
export const MAX_LEVEL = 100;

export const LEVEL_100_COPY =
  "Level 100 — Wall Street prestige unlocked. You're a MarketMind legend!";

/**
 * XP needed to go from `level` → `level + 1`.
 * Tuned checkpoints: L1→2 ~100, L15→16 ~800, L40→41 ~3500, L75→76 ~9000.
 */
export function xpToNextLevel(level: number): number {
  const L = Math.max(1, Math.min(level, MAX_LEVEL));
  return Math.round(70 + 38 * L + 0.7 * L * L + 0.009 * L * L * L);
}

/** Cumulative XP required to *reach* a level (level 1 = 0). */
export function totalXpForLevel(level: number): number {
  const target = Math.max(1, level);
  let total = 0;
  for (let l = 1; l < target; l++) {
    total += xpToNextLevel(l);
  }
  return total;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  let remaining = Math.max(0, xp);
  while (level < MAX_LEVEL) {
    const need = xpToNextLevel(level);
    if (remaining < need) break;
    remaining -= need;
    level += 1;
  }
  return level;
}

export function xpProgressInLevel(xp: number): {
  current: number;
  needed: number;
  pct: number;
  atCap: boolean;
} {
  const level = levelFromXp(xp);
  const floor = totalXpForLevel(level);
  if (level >= MAX_LEVEL) {
    const needed = xpToNextLevel(MAX_LEVEL);
    const current = Math.min(needed, Math.max(0, xp - floor));
    return {
      current,
      needed,
      pct: Math.min(100, (current / needed) * 100),
      atCap: true,
    };
  }
  const needed = xpToNextLevel(level);
  const current = Math.max(0, xp - floor);
  return {
    current,
    needed,
    pct: Math.min(100, (current / needed) * 100),
    atCap: false,
  };
}
