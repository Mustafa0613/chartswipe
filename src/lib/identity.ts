import type {
  CosmeticRarity,
  IdentityItem,
  IdentityKind,
  ProfileFrameId,
  ProfileTitleId,
  VictoryEffectId,
  CardBorderId,
  PortfolioBadgeId,
  BackgroundId,
} from "./types";

/**
 * Identity cosmetics — months to collect.
 * Shop-buyable items appear in rotating inventory; mythic / event-only stay earn-gated.
 */
export const IDENTITY_CATALOG: IdentityItem[] = [
  // Titles
  {
    id: "title-rookie",
    kind: "title",
    label: "Rookie Desk",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Starter title",
  },
  {
    id: "title-tech-scout",
    kind: "title",
    label: "Tech Scout",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Technology collection",
  },
  {
    id: "title-care-cap",
    kind: "title",
    label: "Care Cap",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Healthcare collection",
  },
  {
    id: "title-bank-vault",
    kind: "title",
    label: "Bank Vault",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Banking collection",
  },
  {
    id: "title-chain-runner",
    kind: "title",
    label: "Chain Runner",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "Crypto collection",
  },
  {
    id: "title-chart-marathoner",
    kind: "title",
    label: "Chart Marathoner",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "500 predictions",
  },
  {
    id: "title-conviction-king",
    kind: "title",
    label: "Conviction King",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "100 high-conviction wins",
  },
  {
    id: "title-century-club",
    kind: "title",
    label: "Century Club",
    rarity: "mythic",
    price: 0,
    shop: false,
    blurb: "Level 100",
  },
  {
    id: "title-tape-runner",
    kind: "title",
    label: "Tape Runner",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Season reward",
  },
  {
    id: "title-night-owl",
    kind: "title",
    label: "Night Owl",
    rarity: "rare",
    price: 7_500,
    shop: true,
    blurb: "Shop exclusive",
  },

  // Frames
  {
    id: "frame-plain",
    kind: "frame",
    label: "Plain Frame",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Default",
  },
  {
    id: "frame-blue-ring",
    kind: "frame",
    label: "Blue Ring",
    rarity: "common",
    price: 1_200,
    shop: true,
    blurb: "Soft blue border",
  },
  {
    id: "frame-gold-edge",
    kind: "frame",
    label: "Gold Edge",
    rarity: "rare",
    price: 8_000,
    shop: true,
    blurb: "Warm gold trim",
  },
  {
    id: "frame-power-grid",
    kind: "frame",
    label: "Power Grid",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Energy collection",
  },
  {
    id: "frame-fifty-grand",
    kind: "frame",
    label: "Fifty Grand",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "$50k portfolio",
  },
  {
    id: "frame-boss-hunter",
    kind: "frame",
    label: "Boss Hunter",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "All historical bosses",
  },
  {
    id: "frame-global-guide",
    kind: "frame",
    label: "Global Guide",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "International collection",
  },
  {
    id: "frame-spring-tape",
    kind: "frame",
    label: "Spring Tape",
    rarity: "rare",
    price: 0,
    shop: false,
    blurb: "Season reward",
  },
  {
    id: "frame-monthly-champ",
    kind: "frame",
    label: "Month Champ",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "Hit $20k in a monthly portfolio — exclusive",
  },

  // Victory effects
  {
    id: "fx-none",
    kind: "victoryEffect",
    label: "None",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Clean wins",
  },
  {
    id: "fx-spark-pop",
    kind: "victoryEffect",
    label: "Spark Pop",
    rarity: "rare",
    price: 6_000,
    shop: true,
    blurb: "Little sparks on wins",
  },
  {
    id: "fx-golden-tape",
    kind: "victoryEffect",
    label: "Golden Tape",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "Conviction achievement",
  },
  {
    id: "fx-petal-burst",
    kind: "victoryEffect",
    label: "Petal Burst",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "Season reward",
  },

  // Card borders
  {
    id: "card-default",
    kind: "cardBorder",
    label: "Default Card",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Starter",
  },
  {
    id: "card-mint-edge",
    kind: "cardBorder",
    label: "Mint Edge",
    rarity: "common",
    price: 900,
    shop: true,
    blurb: "Fresh mint outline",
  },
  {
    id: "card-accuracy-ace",
    kind: "cardBorder",
    label: "Accuracy Ace",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "60% accuracy achievement",
  },

  // Portfolio badges
  {
    id: "badge-starter",
    kind: "portfolioBadge",
    label: "Starter Pin",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Welcome pin",
  },
  {
    id: "badge-dividend-duck",
    kind: "portfolioBadge",
    label: "Dividend Duck",
    rarity: "rare",
    price: 0,
    shop: false,
    blurb: "Dividend collection",
  },
  {
    id: "badge-basket-boss",
    kind: "portfolioBadge",
    label: "Basket Boss",
    rarity: "rare",
    price: 0,
    shop: false,
    blurb: "ETF collection",
  },
  {
    id: "badge-streak-keeper",
    kind: "portfolioBadge",
    label: "Streak Keeper",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "30-day streak",
  },
  {
    id: "badge-world-traveler",
    kind: "portfolioBadge",
    label: "World Traveler",
    rarity: "legendary",
    price: 0,
    shop: false,
    blurb: "All worlds cleared",
  },
  {
    id: "badge-season-finisher",
    kind: "portfolioBadge",
    label: "Season Finisher",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "2,000 season points",
  },

  // Backgrounds
  {
    id: "bg-default",
    kind: "background",
    label: "Desk Default",
    rarity: "common",
    price: 0,
    shop: false,
    blurb: "Clean desk",
  },
  {
    id: "bg-city-dawn",
    kind: "background",
    label: "City Dawn",
    rarity: "rare",
    price: 9_000,
    shop: true,
    blurb: "Soft sunrise skyline",
  },
  {
    id: "bg-spring-tape",
    kind: "background",
    label: "Spring Tape",
    rarity: "epic",
    price: 0,
    shop: false,
    blurb: "Season backdrop",
  },
];

export function identityById(id: string): IdentityItem | undefined {
  return IDENTITY_CATALOG.find((i) => i.id === id);
}

export function identitiesOfKind(kind: IdentityKind): IdentityItem[] {
  return IDENTITY_CATALOG.filter((i) => i.kind === kind);
}

export const DEFAULT_TITLE: ProfileTitleId = "title-rookie";
export const DEFAULT_FRAME: ProfileFrameId = "frame-plain";
export const DEFAULT_VICTORY: VictoryEffectId = "fx-none";
export const DEFAULT_CARD: CardBorderId = "card-default";
export const DEFAULT_BADGE: PortfolioBadgeId = "badge-starter";
export const DEFAULT_BACKGROUND: BackgroundId = "bg-default";

export function rarityLabel(r: CosmeticRarity): string {
  return r.charAt(0).toUpperCase() + r.slice(1);
}
