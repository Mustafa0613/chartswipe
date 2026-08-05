import type { ColorTheme, ThemeMode, CosmeticRarity } from "./types";

export const THEME_MODE_OPTIONS: {
  id: ThemeMode;
  label: string;
  blurb: string;
}[] = [
  { id: "light", label: "Light", blurb: "Bright and airy" },
  { id: "dark", label: "Dark", blurb: "Easy on the eyes" },
  { id: "system", label: "System", blurb: "Match your device" },
];

export type ColorThemeShopItem = {
  id: ColorTheme;
  emoji: string;
  label: string;
  blurb: string;
  swatch: string;
  soft: string;
  /** 0 = free / starter theme */
  price: number;
  rarity: CosmeticRarity;
  shop?: boolean;
};

/**
 * Catalog of accent themes. Rarity-priced; mythic earn-only.
 * Common 500–2k · Rare 5–10k · Epic 25–50k · Legendary 100k+ · Mythic earn-only.
 */
export const COLOR_THEME_SHOP: ColorThemeShopItem[] = [
  {
    id: "ocean",
    emoji: "🌊",
    label: "Ocean",
    blurb: "Classic MarketMind Blue",
    swatch: "#2563EB",
    soft: "#EFF6FF",
    price: 0,
    rarity: "common",
  },
  {
    id: "cherry",
    emoji: "🍒",
    label: "Cherry",
    blurb: "Bold rose accents",
    swatch: "#E11D48",
    soft: "#FFF1F2",
    price: 6_500,
    rarity: "rare",
  },
  {
    id: "mint",
    emoji: "🌿",
    label: "Mint",
    blurb: "Fresh teal energy",
    swatch: "#0D9488",
    soft: "#F0FDFA",
    price: 7_500,
    rarity: "rare",
  },
  {
    id: "sunset",
    emoji: "🌅",
    label: "Sunset",
    blurb: "Warm amber glow",
    swatch: "#EA580C",
    soft: "#FFF7ED",
    price: 32_000,
    rarity: "epic",
  },
  {
    id: "slate",
    emoji: "🩶",
    label: "Slate",
    blurb: "Calm cool gray",
    swatch: "#475569",
    soft: "#F1F5F9",
    price: 28_000,
    rarity: "epic",
  },
  {
    id: "violet",
    emoji: "🟣",
    label: "Violet",
    blurb: "Playful purple",
    swatch: "#7C3AED",
    soft: "#F5F3FF",
    price: 120_000,
    rarity: "legendary",
  },
  {
    id: "aurora",
    emoji: "✨",
    label: "Aurora",
    blurb: "Mythic northern lights — earn only",
    swatch: "#DB2777",
    soft: "#FDF2F8",
    price: 0,
    rarity: "mythic",
    shop: false,
  },
];

/** @deprecated Prefer COLOR_THEME_SHOP — kept for existing imports. */
export const COLOR_THEME_OPTIONS = COLOR_THEME_SHOP;

/** Default Market Cash price for unlockable accent packs (legacy). */
export const COLOR_THEME_PRICE = 32_000;

export const DEFAULT_UNLOCKED_COLOR_THEMES: ColorTheme[] = ["ocean"];

export function getColorThemeItem(id: ColorTheme): ColorThemeShopItem {
  return (
    COLOR_THEME_SHOP.find((t) => t.id === id) ?? COLOR_THEME_SHOP[0]
  );
}

export function isColorThemeUnlocked(
  id: ColorTheme,
  unlocked: ColorTheme[] | undefined,
): boolean {
  const item = getColorThemeItem(id);
  if (item.price === 0 && item.rarity !== "mythic") return true;
  if (item.rarity === "mythic") {
    return (unlocked ?? DEFAULT_UNLOCKED_COLOR_THEMES).includes(id);
  }
  return (unlocked ?? DEFAULT_UNLOCKED_COLOR_THEMES).includes(id);
}

export function resolveMode(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Apply theme attributes on <html> for CSS variable packs. */
export function applyDocumentTheme(
  mode: ThemeMode,
  colorTheme: ColorTheme,
) {
  if (typeof document === "undefined") return;
  const resolved = resolveMode(mode);
  const root = document.documentElement;
  root.dataset.mode = resolved;
  root.dataset.accent = colorTheme;
  root.style.colorScheme = resolved;
}
