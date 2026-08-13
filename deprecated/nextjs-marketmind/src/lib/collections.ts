import type { CollectionId, CosmeticRarity } from "./types";

export type CollectionEntry = {
  ticker: string;
  name: string;
  /** True when a playable scenario exists for this ticker */
  playable: boolean;
};

export type CollectionDef = {
  id: CollectionId;
  title: string;
  blurb: string;
  entries: CollectionEntry[];
  /** Reward on full clear */
  reward: {
    title?: string;
    marketCash?: number;
    identityId?: string;
    rarity: CosmeticRarity;
  };
};

/**
 * Long-term collections. Playable tickers map to existing scenarios;
 * padded catalog entries unlock via predict/play on matching sectors
 * or future scenario drops.
 */
export const COLLECTIONS: CollectionDef[] = [
  {
    id: "technology",
    title: "Technology",
    blurb: "Chips, cloud, and consumer tech",
    reward: {
      title: "Tech Scout",
      marketCash: 5_000,
      identityId: "title-tech-scout",
      rarity: "epic",
    },
    entries: [
      { ticker: "AAPL", name: "Apple", playable: true },
      { ticker: "MSFT", name: "Microsoft", playable: true },
      { ticker: "NVDA", name: "NVIDIA", playable: true },
      { ticker: "META", name: "Meta", playable: true },
      { ticker: "AMZN", name: "Amazon", playable: true },
      { ticker: "ZM", name: "Zoom", playable: true },
      { ticker: "GOOGL", name: "Alphabet", playable: false },
      { ticker: "AVGO", name: "Broadcom", playable: false },
      { ticker: "AMD", name: "AMD", playable: false },
      { ticker: "CRM", name: "Salesforce", playable: false },
      { ticker: "ORCL", name: "Oracle Corp", playable: false },
      { ticker: "ADBE", name: "Adobe", playable: false },
      { ticker: "INTC", name: "Intel", playable: false },
      { ticker: "CSCO", name: "Cisco", playable: false },
      { ticker: "IBM", name: "IBM", playable: false },
      { ticker: "QCOM", name: "Qualcomm", playable: false },
      { ticker: "TXN", name: "Texas Instruments", playable: false },
      { ticker: "NOW", name: "ServiceNow", playable: false },
      { ticker: "SNOW", name: "Snowflake", playable: false },
      { ticker: "PLTR", name: "Palantir", playable: false },
    ],
  },
  {
    id: "healthcare",
    title: "Healthcare",
    blurb: "Pharma, biotech, and care",
    reward: {
      title: "Care Cap",
      marketCash: 5_000,
      identityId: "title-care-cap",
      rarity: "epic",
    },
    entries: [
      { ticker: "JNJ", name: "Johnson & Johnson", playable: false },
      { ticker: "UNH", name: "UnitedHealth", playable: false },
      { ticker: "PFE", name: "Pfizer", playable: false },
      { ticker: "MRK", name: "Merck", playable: false },
      { ticker: "ABBV", name: "AbbVie", playable: false },
      { ticker: "LLY", name: "Eli Lilly", playable: false },
      { ticker: "TMO", name: "Thermo Fisher", playable: false },
      { ticker: "ABT", name: "Abbott", playable: false },
      { ticker: "DHR", name: "Danaher", playable: false },
      { ticker: "BMY", name: "Bristol Myers", playable: false },
      { ticker: "AMGN", name: "Amgen", playable: false },
      { ticker: "GILD", name: "Gilead", playable: false },
      { ticker: "ISRG", name: "Intuitive Surgical", playable: false },
      { ticker: "MDT", name: "Medtronic", playable: false },
      { ticker: "CVS", name: "CVS Health", playable: false },
      { ticker: "CI", name: "Cigna", playable: false },
    ],
  },
  {
    id: "banking",
    title: "Banking",
    blurb: "Banks and financial desks",
    reward: {
      title: "Bank Vault",
      marketCash: 5_000,
      identityId: "title-bank-vault",
      rarity: "epic",
    },
    entries: [
      { ticker: "JPM", name: "JPMorgan", playable: true },
      { ticker: "LEH", name: "Lehman Brothers", playable: true },
      { ticker: "BAC", name: "Bank of America", playable: false },
      { ticker: "WFC", name: "Wells Fargo", playable: false },
      { ticker: "C", name: "Citigroup", playable: false },
      { ticker: "GS", name: "Goldman Sachs", playable: false },
      { ticker: "MS", name: "Morgan Stanley", playable: false },
      { ticker: "SCHW", name: "Charles Schwab", playable: false },
      { ticker: "AXP", name: "American Express", playable: false },
      { ticker: "BLK", name: "BlackRock", playable: false },
      { ticker: "V", name: "Visa", playable: false },
      { ticker: "MA", name: "Mastercard", playable: false },
      { ticker: "USB", name: "U.S. Bancorp", playable: false },
      { ticker: "PNC", name: "PNC", playable: false },
    ],
  },
  {
    id: "energy",
    title: "Energy",
    blurb: "Oil, power, and the green shift",
    reward: {
      title: "Power Grid",
      marketCash: 5_000,
      identityId: "frame-power-grid",
      rarity: "epic",
    },
    entries: [
      { ticker: "TSLA", name: "Tesla", playable: true },
      { ticker: "XOM", name: "ExxonMobil", playable: false },
      { ticker: "CVX", name: "Chevron", playable: false },
      { ticker: "COP", name: "ConocoPhillips", playable: false },
      { ticker: "SLB", name: "Schlumberger", playable: false },
      { ticker: "EOG", name: "EOG Resources", playable: false },
      { ticker: "NEE", name: "NextEra Energy", playable: false },
      { ticker: "DUK", name: "Duke Energy", playable: false },
      { ticker: "ENPH", name: "Enphase", playable: false },
      { ticker: "FSLR", name: "First Solar", playable: false },
      { ticker: "BP", name: "BP", playable: false },
      { ticker: "SHEL", name: "Shell", playable: false },
    ],
  },
  {
    id: "crypto",
    title: "Crypto",
    blurb: "Exchanges and digital assets",
    reward: {
      title: "Chain Runner",
      marketCash: 8_000,
      identityId: "title-chain-runner",
      rarity: "legendary",
    },
    entries: [
      { ticker: "COIN", name: "Coinbase", playable: true },
      { ticker: "MSTR", name: "MicroStrategy", playable: false },
      { ticker: "MARA", name: "Marathon Digital", playable: false },
      { ticker: "RIOT", name: "Riot Platforms", playable: false },
      { ticker: "HOOD", name: "Robinhood", playable: false },
      { ticker: "SQ", name: "Block", playable: false },
      { ticker: "PYPL", name: "PayPal", playable: false },
      { ticker: "IBIT", name: "iShares Bitcoin", playable: false },
      { ticker: "ETH", name: "Ethereum proxy", playable: false },
      { ticker: "BTC", name: "Bitcoin proxy", playable: false },
    ],
  },
  {
    id: "dividend",
    title: "Dividend Stocks",
    blurb: "Steady payers and income names",
    reward: {
      title: "Dividend Duck",
      marketCash: 5_000,
      identityId: "badge-dividend-duck",
      rarity: "rare",
    },
    entries: [
      { ticker: "COST", name: "Costco", playable: true },
      { ticker: "MSFT", name: "Microsoft", playable: true },
      { ticker: "JPM", name: "JPMorgan", playable: true },
      { ticker: "KO", name: "Coca-Cola", playable: false },
      { ticker: "PEP", name: "PepsiCo", playable: false },
      { ticker: "PG", name: "Procter & Gamble", playable: false },
      { ticker: "JNJ", name: "Johnson & Johnson", playable: false },
      { ticker: "MMM", name: "3M", playable: false },
      { ticker: "CAT", name: "Caterpillar", playable: false },
      { ticker: "MCD", name: "McDonald's", playable: false },
      { ticker: "WMT", name: "Walmart", playable: false },
      { ticker: "HD", name: "Home Depot", playable: false },
      { ticker: "VZ", name: "Verizon", playable: false },
      { ticker: "T", name: "AT&T", playable: false },
    ],
  },
  {
    id: "etfs",
    title: "ETFs",
    blurb: "Baskets that track the market",
    reward: {
      title: "Basket Boss",
      marketCash: 5_000,
      identityId: "badge-basket-boss",
      rarity: "rare",
    },
    entries: [
      { ticker: "SPY", name: "S&P 500 ETF", playable: false },
      { ticker: "QQQ", name: "Nasdaq-100 ETF", playable: false },
      { ticker: "IWM", name: "Russell 2000 ETF", playable: false },
      { ticker: "DIA", name: "Dow Jones ETF", playable: false },
      { ticker: "VTI", name: "Total Market", playable: false },
      { ticker: "VOO", name: "Vanguard S&P", playable: false },
      { ticker: "EFA", name: "EAFE", playable: false },
      { ticker: "EEM", name: "Emerging Markets", playable: false },
      { ticker: "XLF", name: "Financials Sector", playable: false },
      { ticker: "XLK", name: "Tech Sector", playable: false },
      { ticker: "XLE", name: "Energy Sector", playable: false },
      { ticker: "ARKK", name: "ARK Innovation", playable: false },
    ],
  },
  {
    id: "international",
    title: "International Markets",
    blurb: "Companies and markets beyond the US",
    reward: {
      title: "Global Guide",
      marketCash: 8_000,
      identityId: "frame-global-guide",
      rarity: "legendary",
    },
    entries: [
      { ticker: "TSLA", name: "Tesla", playable: true },
      { ticker: "NVDA", name: "NVIDIA", playable: true },
      { ticker: "AAPL", name: "Apple", playable: true },
      { ticker: "BABA", name: "Alibaba", playable: false },
      { ticker: "TSM", name: "TSMC", playable: false },
      { ticker: "SONY", name: "Sony", playable: false },
      { ticker: "TM", name: "Toyota", playable: false },
      { ticker: "NVO", name: "Novo Nordisk", playable: false },
      { ticker: "ASML", name: "ASML", playable: false },
      { ticker: "SAP", name: "SAP", playable: false },
      { ticker: "SHOP", name: "Shopify", playable: false },
      { ticker: "SE", name: "Sea Limited", playable: false },
      { ticker: "JD", name: "JD.com", playable: false },
      { ticker: "NIO", name: "NIO", playable: false },
    ],
  },
];

export function collectionById(id: CollectionId): CollectionDef | undefined {
  return COLLECTIONS.find((c) => c.id === id);
}

/** Map scenario sector/ticker → collection ids that can progress. */
export function collectionsForTicker(
  ticker: string,
  sector?: string,
): CollectionId[] {
  const hits = new Set<CollectionId>();
  const t = ticker.toUpperCase();
  for (const col of COLLECTIONS) {
    if (col.entries.some((e) => e.ticker === t)) hits.add(col.id);
  }
  const sec = (sector ?? "").toLowerCase();
  if (sec.includes("tech") || sec.includes("software") || sec.includes("semi")) {
    hits.add("technology");
  }
  if (sec.includes("health") || sec.includes("pharma") || sec.includes("bio")) {
    hits.add("healthcare");
  }
  if (sec.includes("financ") || sec.includes("bank")) hits.add("banking");
  if (sec.includes("energy") || sec.includes("oil") || sec.includes("util")) {
    hits.add("energy");
  }
  if (sec.includes("crypto") || sec.includes("blockchain")) hits.add("crypto");
  return Array.from(hits);
}
