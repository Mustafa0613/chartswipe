import type {
  ChartPoint,
  ConceptQuestion,
  ExperienceLevel,
  InterestCategory,
  Scenario,
} from "./types";
import { INTEREST_CATEGORIES } from "./constants";
function series(
  start: number,
  dates: string[],
  moves: number[],
): ChartPoint[] {
  const points: ChartPoint[] = [];
  let price = start;
  dates.forEach((date, i) => {
    price = Math.round(price * (1 + moves[i]) * 100) / 100;
    points.push({ date, price });
  });
  return points;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "aapl-2018-correction",
    company: "Apple",
    ticker: "AAPL",
    industry: "Consumer Electronics",
    logoEmoji: "🍎",
    logoDomain: "apple.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/AAPL",
    historicalDate: "2018-10-01",
    priceAtMoment: 56.8,
    marketCap: "$1.05T",
    sector: "Technology",
    chartBefore: series(
      42,
      [
        "2018-04",
        "2018-05",
        "2018-06",
        "2018-07",
        "2018-08",
        "2018-09",
        "2018-10",
      ],
      [0.08, 0.06, -0.02, 0.05, 0.1, -0.01, 0.02],
    ),
    chartAfter: series(
      56.8,
      ["2018-11", "2018-12", "2019-01", "2019-02"],
      [-0.12, -0.1, 0.05, 0.04],
    ),
    actualMovePercent: -14.2,
    correctDirection: "down",
    financials: {
      revenueGrowth: "+16% YoY",
      earnings: "Strong iPhone cycle fading",
      debt: "Manageable net cash position",
      margins: "Gross margin ~38%",
      valuation: "Premium vs peers",
      peRatio: "18x forward",
    },
    overview:
      "Apple designs and sells iPhones, Macs, wearables, and services. In late 2018, China demand concerns and a maturing smartphone cycle weighed on sentiment.",
    competitors: ["Samsung", "Huawei", "Google"],
    timeline: [
      {
        year: "2018",
        title: "Services acceleration",
        detail: "Services revenue becoming a larger profit driver",
      },
      {
        year: "2018",
        title: "China exposure",
        detail: "Growing reliance on Greater China growth",
      },
      {
        year: "2018-Q4",
        title: "Guidance caution",
        detail: "Management began signaling softer demand",
      },
    ],
    newsAtTime: [
      "Analysts cut iPhone unit estimates for holiday quarter",
      "Trade-war headlines intensify around China supply chain",
      "Tech megacaps extend multi-month rally into autumn",
    ],
    aiSummary:
      "The most important factors were fading iPhone upgrade demand, China growth risk, and a stretched valuation after a strong run. Momentum looked healthy on the chart, but fundamentals were cooling.",
    outcomeExplanation:
      "Apple sold off sharply into year-end as guidance disappointment and China weakness hit. Strong prior momentum was not enough once earnings expectations reset.",
    concepts: ["momentum fade", "guidance risk", "China exposure"],
    skills: ["technical", "fundamental", "news"],
    difficulty: 1,
  },
  {
    id: "amzn-covid-2020",
    company: "Amazon",
    ticker: "AMZN",
    industry: "E-commerce & Cloud",
    logoEmoji: "📦",
    logoDomain: "amazon.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/AMZN",
    historicalDate: "2020-03-16",
    priceAtMoment: 89.4,
    marketCap: "$890B",
    sector: "Consumer Discretionary",
    chartBefore: series(
      95,
      [
        "2019-10",
        "2019-11",
        "2019-12",
        "2020-01",
        "2020-02",
        "2020-03-01",
        "2020-03-16",
      ],
      [0.02, 0.03, 0.01, 0.05, -0.08, -0.12, -0.06],
    ),
    chartAfter: series(
      89.4,
      ["2020-04", "2020-05", "2020-06", "2020-07"],
      [0.18, 0.08, 0.12, 0.1],
    ),
    actualMovePercent: 48.6,
    correctDirection: "up",
    financials: {
      revenueGrowth: "+20% pre-pandemic trend",
      earnings: "AWS highly profitable; retail thin margins",
      debt: "Investment-grade balance sheet",
      margins: "Operating margin pressured by fulfillment",
      valuation: "Rich on near-term earnings",
      peRatio: "High teens on adjusted",
    },
    overview:
      "Amazon operates e-commerce, logistics, and AWS. In March 2020, markets panicked over COVID while online commerce and cloud demand were about to surge.",
    competitors: ["Walmart", "Shopify", "Microsoft Azure"],
    timeline: [
      {
        year: "2019",
        title: "AWS leadership",
        detail: "Cloud remained the profit engine",
      },
      {
        year: "2020-03",
        title: "Lockdown onset",
        detail: "Physical retail abruptly constrained",
      },
    ],
    newsAtTime: [
      "WHO pandemic declaration; equity markets in freefall",
      "Consumers shift spending online as stores close",
      "AWS seen as critical infrastructure for remote work",
    ],
    aiSummary:
      "Panic selling hit everything, including Amazon. But the business was uniquely positioned for lockdowns: e-commerce share gains and cloud demand. Distinguishing temporary market fear from durable demand was the key skill.",
    outcomeExplanation:
      "After the March crash, Amazon rallied hard as online orders exploded and AWS demand accelerated. Investors who separated virus panic from structural winners were rewarded.",
    concepts: ["crisis opportunity", "structural demand", "fear vs fundamentals"],
    skills: ["psychology", "fundamental", "research"],
    eventTag: "COVID Crash",
    difficulty: 2,
  },
  {
    id: "tsla-2020-split-run",
    company: "Tesla",
    ticker: "TSLA",
    industry: "Electric Vehicles",
    logoEmoji: "⚡",
    logoDomain: "tesla.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/TSLA",
    historicalDate: "2020-07-01",
    priceAtMoment: 74.6,
    marketCap: "$138B",
    sector: "Automotive",
    chartBefore: series(
      28,
      [
        "2020-01",
        "2020-02",
        "2020-03",
        "2020-04",
        "2020-05",
        "2020-06",
        "2020-07",
      ],
      [0.35, 0.1, -0.35, 0.45, 0.2, 0.3, 0.15],
    ),
    chartAfter: series(
      74.6,
      ["2020-08", "2020-09", "2020-10", "2020-11"],
      [0.55, -0.12, 0.08, 0.35],
    ),
    actualMovePercent: 72.4,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Strong Model 3 ramp",
      earnings: "First sustained GAAP profitability emerging",
      debt: "Improving after capital raises",
      margins: "Automotive margins expanding",
      valuation: "Extremely elevated vs auto peers",
      peRatio: "Speculative premium",
    },
    overview:
      "Tesla designs EVs and energy products. By mid-2020, profitability evidence and S&P inclusion speculation fueled a parabolic narrative.",
    competitors: ["GM", "Ford", "NIO"],
    timeline: [
      {
        year: "2019",
        title: "China Gigafactory",
        detail: "Local production improved cost and delivery",
      },
      {
        year: "2020",
        title: "Profitability proof",
        detail: "Consecutive profitable quarters changed narrative",
      },
    ],
    newsAtTime: [
      "Retail trading frenzy elevates EV names",
      "Battery cost declines continue industry-wide",
      "Inclusion in major indexes becoming a live debate",
    ],
    aiSummary:
      "Trend, narrative, and improving fundamentals aligned. Valuation risk was extreme, but momentum and catalyst path (profitability + index inclusion) dominated near-term returns.",
    outcomeExplanation:
      "Tesla continued a powerful run into late 2020. High confidence trend-following worked; fighting the tape on valuation alone was costly in this window.",
    concepts: ["momentum", "narrative premium", "catalyst path"],
    skills: ["technical", "psychology", "patterns"],
    eventTag: "AI / Growth Boom",
    difficulty: 3,
  },
  {
    id: "lehman-2008",
    company: "Lehman Brothers",
    ticker: "LEH",
    industry: "Investment Banking",
    logoEmoji: "🏦",
    logoDomain: "lehmanbrothers.com",
    logoUrl: "https://www.google.com/s2/favicons?sz=128&domain=lehmanbrothers.com",
    historicalDate: "2008-09-08",
    priceAtMoment: 14.2,
    marketCap: "$6.1B",
    sector: "Financials",
    chartBefore: series(
      65,
      [
        "2008-03",
        "2008-04",
        "2008-05",
        "2008-06",
        "2008-07",
        "2008-08",
        "2008-09",
      ],
      [-0.25, -0.1, -0.05, -0.2, -0.15, -0.18, -0.22],
    ),
    chartAfter: series(
      14.2,
      ["2008-09-12", "2008-09-15"],
      [-0.4, -0.99],
    ),
    actualMovePercent: -99,
    correctDirection: "down",
    financials: {
      revenueGrowth: "Collapsing franchise confidence",
      earnings: "Huge write-downs on mortgage assets",
      debt: "Extreme leverage; funding fragile",
      margins: "N/A — survival mode",
      valuation: "Distressed",
      peRatio: "Meaningless under stress",
    },
    overview:
      "Lehman was a major investment bank heavily exposed to mortgage-backed securities. By September 2008, funding markets had lost trust.",
    competitors: ["Goldman Sachs", "Morgan Stanley", "Merrill Lynch"],
    timeline: [
      {
        year: "2007",
        title: "Subprime cracks",
        detail: "Mortgage losses begin across Wall Street",
      },
      {
        year: "2008-03",
        title: "Bear Stearns rescue",
        detail: "Market sees what happens to weak broker-dealers",
      },
      {
        year: "2008-09",
        title: "Capital scramble",
        detail: "Failed attempts to raise capital or find a buyer",
      },
    ],
    newsAtTime: [
      "Credit spreads blow out; overnight funding stress rises",
      "Rumors swirl about capital raises and potential buyers",
      "Regulators and peers debate systemic risk containment",
    ],
    aiSummary:
      "Leverage, asset quality, and funding risk dominated. Chart downtrend, balance-sheet stress, and peer failures all pointed to extreme downside — classic risk-management case.",
    outcomeExplanation:
      "Lehman filed for bankruptcy on September 15, 2008. Solvency and liquidity risk overwhelmed any short-term bounce thesis.",
    concepts: ["leverage risk", "liquidity crisis", "contagion"],
    skills: ["risk", "fundamental", "news"],
    eventTag: "2008 Financial Crisis",
    difficulty: 4,
  },
  {
    id: "nvda-ai-2023",
    company: "NVIDIA",
    ticker: "NVDA",
    industry: "Semiconductors",
    logoEmoji: "🎮",
    logoDomain: "nvidia.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/NVDA",
    historicalDate: "2023-05-22",
    priceAtMoment: 31.2,
    marketCap: "$760B",
    sector: "Technology",
    chartBefore: series(
      14,
      [
        "2022-11",
        "2022-12",
        "2023-01",
        "2023-02",
        "2023-03",
        "2023-04",
        "2023-05",
      ],
      [0.12, -0.08, 0.28, 0.18, 0.15, 0.1, 0.2],
    ),
    chartAfter: series(
      31.2,
      ["2023-06", "2023-07", "2023-08", "2023-09"],
      [0.25, 0.12, 0.05, -0.08],
    ),
    actualMovePercent: 32.8,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Data center accelerating",
      earnings: "Guidance expected to shock higher",
      debt: "Strong net cash",
      margins: "Gross margins expanding with AI mix",
      valuation: "Premium but rising estimate revisions",
      peRatio: "Elevated on trailing, compressing on forward",
    },
    overview:
      "NVIDIA designs GPUs critical for AI training. In May 2023, the market awaited earnings that would confirm generative-AI demand.",
    competitors: ["AMD", "Intel", "Broadcom"],
    timeline: [
      {
        year: "2022",
        title: "ChatGPT moment",
        detail: "Generative AI enters mainstream awareness",
      },
      {
        year: "2023",
        title: "CUDA moat",
        detail: "Software ecosystem reinforces hardware leadership",
      },
    ],
    newsAtTime: [
      "Hyperscalers increase AI capex commentary",
      "GPU shortages reported across cloud providers",
      "Market debates whether AI spend is cyclical spike or multi-year cycle",
    ],
    aiSummary:
      "Estimate revisions, product scarcity, and platform moat mattered more than trailing valuation. This was a fundamentals + narrative inflection, not a pure chart trade.",
    outcomeExplanation:
      "NVIDIA crushed earnings and guided far above expectations, igniting a multi-month AI-led re-rating. Forward demand visibility overwhelmed valuation concerns.",
    concepts: ["estimate revisions", "platform moat", "AI capex cycle"],
    skills: ["fundamental", "news", "research"],
    eventTag: "AI Boom",
    difficulty: 3,
  },
  {
    id: "meta-2022-rebrand",
    company: "Meta Platforms",
    ticker: "META",
    industry: "Social Media & Ads",
    logoEmoji: "📘",
    logoDomain: "meta.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/META",
    historicalDate: "2022-10-26",
    priceAtMoment: 97.8,
    marketCap: "$260B",
    sector: "Communication Services",
    chartBefore: series(
      320,
      [
        "2022-04",
        "2022-05",
        "2022-06",
        "2022-07",
        "2022-08",
        "2022-09",
        "2022-10",
      ],
      [-0.15, -0.05, -0.12, -0.08, -0.1, -0.12, -0.18],
    ),
    chartAfter: series(
      97.8,
      ["2022-11", "2022-12", "2023-01", "2023-02"],
      [0.08, -0.05, 0.22, 0.15],
    ),
    actualMovePercent: 42.1,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Ads slowdown; Reality Labs losses large",
      earnings: "Margin compression from metaverse spend",
      debt: "Healthy balance sheet",
      margins: "Operating margins under pressure",
      valuation: "Deep discount vs history",
      peRatio: "Low teens / single-digit on some metrics",
    },
    overview:
      "Meta runs Facebook, Instagram, and WhatsApp. By late 2022, ad weakness and Reality Labs spending crushed the stock — creating a classic mean-reversion setup if cost discipline returned.",
    competitors: ["Google", "TikTok/ByteDance", "Snap"],
    timeline: [
      {
        year: "2021",
        title: "Rebrand to Meta",
        detail: "Heavy metaverse investment announced",
      },
      {
        year: "2022",
        title: "Apple ATT impact",
        detail: "Ad targeting efficiency hit by privacy changes",
      },
    ],
    newsAtTime: [
      "Efficiency narrative begins circulating among investors",
      "Engagement on Instagram Reels competitive with TikTok",
      "Stock trades near multi-year lows despite cash generation",
    ],
    aiSummary:
      "Price had already discounted a lot of bad news. The question was whether management would pivot to efficiency. Contrarian value + operating leverage setup.",
    outcomeExplanation:
      "Meta embarked on a major efficiency drive and ads recovered into 2023, producing a powerful rebound from depressed levels.",
    concepts: ["mean reversion", "cost discipline", "sentiment extremes"],
    skills: ["fundamental", "psychology", "risk"],
    difficulty: 4,
  },
  {
    id: "zoom-2020-peak",
    company: "Zoom",
    ticker: "ZM",
    industry: "Video Communications",
    logoEmoji: "📹",
    logoDomain: "zoom.us",
    logoUrl: "https://assets.parqet.com/logos/symbol/ZM",
    historicalDate: "2020-10-01",
    priceAtMoment: 460,
    marketCap: "$130B",
    sector: "Technology",
    chartBefore: series(
      70,
      [
        "2020-03",
        "2020-04",
        "2020-05",
        "2020-06",
        "2020-07",
        "2020-08",
        "2020-09",
      ],
      [0.6, 0.25, 0.2, 0.15, 0.18, 0.1, 0.05],
    ),
    chartAfter: series(
      460,
      ["2020-11", "2020-12", "2021-01", "2021-02"],
      [0.05, -0.08, -0.15, -0.12],
    ),
    actualMovePercent: -28.4,
    correctDirection: "down",
    financials: {
      revenueGrowth: "Explosive pandemic pull-forward",
      earnings: "High margins on surge usage",
      debt: "Strong cash",
      margins: "Elevated vs sustainable levels",
      valuation: "Extreme growth multiple",
      peRatio: "Triple-digit on many frames",
    },
    overview:
      "Zoom became the default remote-work tool in 2020. By autumn, valuation priced in permanence of pandemic usage that was unlikely to fully persist.",
    competitors: ["Microsoft Teams", "Google Meet", "Cisco Webex"],
    timeline: [
      {
        year: "2020",
        title: "Work-from-home boom",
        detail: "MAUs and enterprise adoption spiked",
      },
      {
        year: "2020-H2",
        title: "Competition intensifies",
        detail: "Big tech bundles video into existing suites",
      },
    ],
    newsAtTime: [
      "Vaccine progress raises reopening expectations",
      "Microsoft Teams rapidly gains enterprise share",
      "Growth stocks trade at historically rich multiples",
    ],
    aiSummary:
      "Pull-forward demand + peak multiples + competitive pressure is a dangerous trio. Charts still looked strong, but fundamental durability was the real question.",
    outcomeExplanation:
      "As reopening hopes rose and competition mounted, Zoom de-rated. Pandemic winners with unsustainable growth baselines often reverse hardest.",
    concepts: ["pull-forward demand", "multiple compression", "competition"],
    skills: ["fundamental", "risk", "patterns"],
    eventTag: "COVID Crash",
    difficulty: 3,
  },
  {
    id: "jpm-2020-bottom",
    company: "JPMorgan Chase",
    ticker: "JPM",
    industry: "Banking",
    logoEmoji: "🏛️",
    logoDomain: "jpmorganchase.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/JPM",
    historicalDate: "2020-03-23",
    priceAtMoment: 79.0,
    marketCap: "$250B",
    sector: "Financials",
    chartBefore: series(
      135,
      [
        "2019-11",
        "2019-12",
        "2020-01",
        "2020-02",
        "2020-03-01",
        "2020-03-16",
        "2020-03-23",
      ],
      [0.02, 0.03, -0.02, -0.1, -0.2, -0.18, -0.12],
    ),
    chartAfter: series(
      79,
      ["2020-04", "2020-05", "2020-06", "2020-07"],
      [0.2, 0.05, 0.08, 0.04],
    ),
    actualMovePercent: 35.2,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Net interest income resilient",
      earnings: "Credit loss provisions rising",
      debt: "Well-capitalized systemically important bank",
      margins: "Provisioning weighs near-term",
      valuation: "Below tangible book on panic prints",
      peRatio: "Depressed on fear",
    },
    overview:
      "JPMorgan is the largest U.S. bank. At the COVID market bottom, credit fears dominated — but capital strength and Fed backstops mattered more than the tape.",
    competitors: ["Bank of America", "Citigroup", "Wells Fargo"],
    timeline: [
      {
        year: "2008",
        title: "Crisis survivor",
        detail: "Emerged stronger from prior financial crisis",
      },
      {
        year: "2020-03",
        title: "Fed intervention",
        detail: "Unprecedented liquidity and credit facilities",
      },
    ],
    newsAtTime: [
      "Fed cuts rates to zero and launches QE programs",
      "Congress debates massive fiscal stimulus",
      "Bank stocks priced for severe credit apocalypse",
    ],
    aiSummary:
      "Systemically important banks with Fed support rarely go to zero in a policy backstop environment. Distinguishing solvency risk from temporary mark-to-market panic was essential.",
    outcomeExplanation:
      "From the March 23 lows, JPM rebounded with the broader market as policy support arrived and worst-case credit fears eased.",
    concepts: ["policy backstop", "panic selling", "capital strength"],
    skills: ["risk", "psychology", "fundamental"],
    eventTag: "COVID Crash",
    difficulty: 1,
  },
  {
    id: "nflx-dotcom-adjacent",
    company: "Netflix",
    ticker: "NFLX",
    industry: "Streaming Entertainment",
    logoEmoji: "🎬",
    logoDomain: "netflix.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/NFLX",
    historicalDate: "2011-10-01",
    priceAtMoment: 16.5,
    marketCap: "$9B",
    sector: "Communication Services",
    chartBefore: series(
      28,
      [
        "2011-04",
        "2011-05",
        "2011-06",
        "2011-07",
        "2011-08",
        "2011-09",
        "2011-10",
      ],
      [0.05, -0.02, 0.08, -0.25, -0.15, -0.2, -0.12],
    ),
    chartAfter: series(
      16.5,
      ["2011-11", "2011-12", "2012-01", "2012-02"],
      [-0.15, 0.05, 0.2, 0.15],
    ),
    actualMovePercent: 18.5,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Streaming transition underway",
      earnings: "Near-term hit from Qwikster misstep",
      debt: "Content obligations rising",
      margins: "Compressed during model shift",
      valuation: "Punished after subscriber scare",
      peRatio: "Volatile",
    },
    overview:
      "Netflix was shifting from DVD-by-mail to streaming. A botched pricing/Qwikster plan triggered subscriber losses and a brutal drawdown.",
    competitors: ["Hulu", "Amazon Prime Video", "cable bundles"],
    timeline: [
      {
        year: "2011",
        title: "Qwikster backlash",
        detail: "Pricing split angered customers",
      },
      {
        year: "2011",
        title: "Streaming bet",
        detail: "Long-term strategy still intact despite execution error",
      },
    ],
    newsAtTime: [
      "Subscriber losses reported after pricing controversy",
      "CEO apologizes; brand trust damaged short-term",
      "Secular shift from physical media to streaming continues",
    ],
    aiSummary:
      "A self-inflicted wound crushed sentiment, but the secular streaming thesis remained. Separating temporary execution error from broken business model is a core fundamental skill.",
    outcomeExplanation:
      "After the capitulation period, Netflix stabilized and eventually resumed its multi-year streaming growth path. Patient research beat panic.",
    concepts: ["execution vs thesis", "capitulation", "secular trend"],
    skills: ["research", "fundamental", "psychology"],
    difficulty: 4,
  },
  {
    id: "msft-cloud-2015",
    company: "Microsoft",
    ticker: "MSFT",
    industry: "Software & Cloud",
    logoEmoji: "🪟",
    logoDomain: "microsoft.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/MSFT",
    historicalDate: "2015-09-01",
    priceAtMoment: 43.5,
    marketCap: "$340B",
    sector: "Technology",
    chartBefore: series(
      38,
      [
        "2015-03",
        "2015-04",
        "2015-05",
        "2015-06",
        "2015-07",
        "2015-08",
        "2015-09",
      ],
      [0.03, 0.04, -0.02, 0.02, 0.05, -0.08, 0.03],
    ),
    chartAfter: series(
      43.5,
      ["2015-10", "2015-11", "2015-12", "2016-01"],
      [0.06, 0.04, 0.05, -0.08],
    ),
    actualMovePercent: 8.2,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Commercial cloud accelerating",
      earnings: "Stable cash cow with growth optionality",
      debt: "Strong balance sheet",
      margins: "High software margins",
      valuation: "Reasonable for quality compounder",
      peRatio: "Mid-teens",
    },
    overview:
      "Under Satya Nadella, Microsoft was pivoting to cloud and subscription. Azure and Office 365 were still under-appreciated by many investors.",
    competitors: ["Amazon AWS", "Google", "Oracle"],
    timeline: [
      {
        year: "2014",
        title: "Nadella era",
        detail: "Culture and strategy shift to cloud-first",
      },
      {
        year: "2015",
        title: "Windows 10 launch",
        detail: "Mixed short-term optics; cloud thesis intact",
      },
    ],
    newsAtTime: [
      "Azure growth rates impress on earnings calls",
      "Market still anchors Microsoft as legacy PC company",
      "Enterprise software budgets shifting to cloud",
    ],
    aiSummary:
      "Quality compounder with an under-owned growth vector. Identifying strategic inflection before consensus fully reprices is core company-research skill.",
    outcomeExplanation:
      "Microsoft continued grinding higher as cloud mix improved. Not a moonshot month, but the direction favored patient bulls on fundamentals.",
    concepts: ["business model shift", "quality compounder", "consensus lag"],
    skills: ["research", "fundamental", "patterns"],
    difficulty: 1,
  },
  {
    id: "coin-2021-peak",
    company: "Coinbase",
    ticker: "COIN",
    industry: "Crypto Exchange",
    logoEmoji: "🪙",
    logoDomain: "coinbase.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/COIN",
    historicalDate: "2021-11-08",
    priceAtMoment: 352,
    marketCap: "$75B",
    sector: "Financials",
    chartBefore: series(
      250,
      [
        "2021-05",
        "2021-06",
        "2021-07",
        "2021-08",
        "2021-09",
        "2021-10",
        "2021-11",
      ],
      [-0.15, -0.1, 0.2, 0.15, -0.08, 0.25, 0.12],
    ),
    chartAfter: series(
      352,
      ["2021-12", "2022-01", "2022-02", "2022-03"],
      [-0.2, -0.25, -0.15, -0.1],
    ),
    actualMovePercent: -48.6,
    correctDirection: "down",
    financials: {
      revenueGrowth: "Highly cyclical with crypto volumes",
      earnings: "Peak-cycle profitability",
      debt: "Adequate but business cyclical",
      margins: "Elevated on frothy volumes",
      valuation: "Prices in continued crypto boom",
      peRatio: "Peak multiples on peak earnings",
    },
    overview:
      "Coinbase earns primarily from trading volumes. Late 2021 crypto prices and retail speculation were near cycle highs.",
    competitors: ["Binance", "Kraken", "Robinhood crypto"],
    timeline: [
      {
        year: "2021",
        title: "Direct listing",
        detail: "Went public into a crypto bull market",
      },
      {
        year: "2021-Q4",
        title: "Cycle heat",
        detail: "BTC and speculative alts near local peaks",
      },
    ],
    newsAtTime: [
      "Bitcoin near all-time highs; retail FOMO elevated",
      "Regulatory scrutiny of crypto increasing",
      "Trading volumes historically mean-revert after mania",
    ],
    aiSummary:
      "Cyclical revenue at peak + rich valuation is a risk-management red flag. When the underlying asset class is euphoric, exchange earnings are often near a top.",
    outcomeExplanation:
      "Crypto winter followed. Volumes and COIN shares collapsed as the cycle turned — a textbook peak-earnings trap.",
    concepts: ["cyclical earnings", "euphoria risk", "mean reversion"],
    skills: ["risk", "psychology", "fundamental"],
    difficulty: 3,
  },
  {
    id: "cost-defensive-2022",
    company: "Costco",
    ticker: "COST",
    industry: "Retail Membership",
    logoEmoji: "🛒",
    logoDomain: "costco.com",
    logoUrl: "https://assets.parqet.com/logos/symbol/COST",
    historicalDate: "2022-06-15",
    priceAtMoment: 420,
    marketCap: "$185B",
    sector: "Consumer Staples",
    chartBefore: series(
      500,
      [
        "2022-01",
        "2022-02",
        "2022-03",
        "2022-04",
        "2022-05",
        "2022-06-01",
        "2022-06-15",
      ],
      [-0.05, -0.04, 0.05, -0.08, -0.06, -0.05, -0.03],
    ),
    chartAfter: series(
      420,
      ["2022-07", "2022-08", "2022-09", "2022-10"],
      [0.08, 0.04, -0.1, 0.05],
    ),
    actualMovePercent: 6.4,
    correctDirection: "up",
    financials: {
      revenueGrowth: "Resilient traffic and membership fees",
      earnings: "Stable membership income stream",
      debt: "Conservative",
      margins: "Thin merchandise margins; fee leverage",
      valuation: "Always premium; less extreme after drawdown",
      peRatio: "Premium to retail peers",
    },
    overview:
      "Costco’s membership model is defensive. In the 2022 bear market, quality compounders sold off with everything — sometimes creating relative opportunity.",
    competitors: ["Walmart", "Target", "Amazon"],
    timeline: [
      {
        year: "2022",
        title: "Inflation surge",
        detail: "Consumers trade down to value retailers",
      },
      {
        year: "2022",
        title: "Rate hike cycle",
        detail: "Growth multiples compress across market",
      },
    ],
    newsAtTime: [
      "Fed aggressive tightening weighs on equity valuations",
      "Consumers seek value amid inflation",
      "Membership renewal rates remain exceptionally high",
    ],
    aiSummary:
      "Defensive quality in a risk-off tape. Not immune to multiple compression, but membership economics and traffic resilience favored relative strength.",
    outcomeExplanation:
      "Costco held up better than many discretionary names and ground higher near-term as investors rotated toward resilient cash flows.",
    concepts: ["defensive quality", "membership moat", "relative strength"],
    skills: ["research", "risk", "fundamental"],
    difficulty: 1,
  },
];

export const CONCEPT_QUESTIONS: ConceptQuestion[] = [
  // —— Beginner (1–2) ——
  {
    id: "q-stock-is",
    prompt: "What is a stock?",
    options: [
      "A loan you make to a company",
      "A small ownership slice of a company",
      "A guarantee the price will rise",
      "A type of savings account",
    ],
    correctIndex: 1,
    explanation:
      "Buying a stock means owning a piece of the company — not lending it money (that’s more like a bond).",
    skill: "fundamental",
    difficulty: 1,
  },
  {
    id: "q-up-down",
    prompt: "If more people want to buy a stock than sell it, the price usually:",
    options: ["Goes up", "Goes down", "Freezes forever", "Turns into a dividend"],
    correctIndex: 0,
    explanation:
      "Prices move with supply and demand. More buyers than sellers tends to push the price higher.",
    skill: "technical",
    difficulty: 1,
  },
  {
    id: "q-bull-bear",
    prompt: "A “bullish” prediction means you think the stock will:",
    options: ["Go down", "Go up", "Stay exactly flat", "Pay a bigger dividend tomorrow"],
    correctIndex: 1,
    explanation: "Bullish = you expect prices to rise. Bearish = you expect them to fall.",
    skill: "psychology",
    difficulty: 1,
  },
  {
    id: "q-chart-shows",
    prompt: "A price chart mainly shows:",
    options: [
      "How the stock’s price moved over time",
      "The CEO’s salary",
      "Tomorrow’s exact closing price",
      "Whether a company is ethical",
    ],
    correctIndex: 0,
    explanation:
      "Charts summarize past price (and often volume). They don’t guarantee the future.",
    skill: "technical",
    difficulty: 1,
  },
  {
    id: "q-risk-basic",
    prompt: "What’s one simple way to reduce risk from one bad company?",
    options: [
      "Put all money in that one hot stock",
      "Own several different companies (diversify)",
      "Never look at the news",
      "Only buy on Fridays",
    ],
    correctIndex: 1,
    explanation:
      "Diversification spreads risk so one company’s problems hurt less.",
    skill: "risk",
    difficulty: 1,
  },
  {
    id: "q-candle-color",
    prompt: "On most charts, a green (or hollow) candle usually means:",
    options: [
      "The close was higher than the open",
      "The company paid a dividend that day",
      "Trading was illegal",
      "Volume was zero",
    ],
    correctIndex: 0,
    explanation:
      "Bullish candles typically close above their open — price rose during that period.",
    skill: "technical",
    difficulty: 1,
  },
  {
    id: "q-news-moves",
    prompt: "Why can a big news headline move a stock quickly?",
    options: [
      "News never affects prices",
      "Investors update what they think the company is worth",
      "Charts delete themselves",
      "Dividends become mandatory",
    ],
    correctIndex: 1,
    explanation:
      "Prices reflect expectations. Surprising news changes those expectations fast.",
    skill: "news",
    difficulty: 2,
  },
  {
    id: "q-support",
    prompt: "In charts, a support level is roughly:",
    options: [
      "A price zone where buying interest often appears",
      "A government bailout",
      "The company’s cash balance",
      "An analyst’s favorite color",
    ],
    correctIndex: 0,
    explanation:
      "Support is an area where buyers have shown up before, sometimes pausing a drop.",
    skill: "technical",
    difficulty: 2,
  },
  {
    id: "q-fomo",
    prompt: "Buying only because a stock already rocketed higher is often:",
    options: [
      "Careful value investing",
      "FOMO / chase behavior",
      "Hedging",
      "Dollar-cost averaging",
    ],
    correctIndex: 1,
    explanation:
      "Chasing a move without a thesis is a common psychology trap.",
    skill: "psychology",
    difficulty: 2,
  },
  {
    id: "q-diversify",
    prompt: "Diversification primarily helps investors:",
    options: [
      "Guarantee higher returns",
      "Eliminate all losses",
      "Reduce damage from any single company going wrong",
      "Avoid learning about companies",
    ],
    correctIndex: 2,
    explanation:
      "It cuts company-specific risk — not all market risk.",
    skill: "risk",
    difficulty: 2,
  },
  {
    id: "q-volume-basic",
    prompt: "Higher trading volume during a big price move usually suggests:",
    options: [
      "Nobody is paying attention",
      "More people are actively trading that move",
      "The chart is broken",
      "Dividends doubled",
    ],
    correctIndex: 1,
    explanation:
      "Volume is participation. Strong moves with rising volume often have more conviction.",
    skill: "technical",
    difficulty: 2,
  },
  {
    id: "q-pe",
    prompt: "A very high P/E ratio most directly suggests:",
    options: [
      "The company has no debt",
      "Investors are paying a premium for expected growth (or euphoria)",
      "The stock must rise next month",
      "Dividends are guaranteed",
    ],
    correctIndex: 1,
    explanation:
      "P/E is price paid per dollar of earnings. High P/E can mean growth hopes — or a bubble.",
    skill: "fundamental",
    difficulty: 2,
  },

  // —— Intermediate (3) ——
  {
    id: "q-guidance",
    prompt: "Why can lowered earnings guidance move a stock more than past earnings?",
    options: [
      "Markets price future expectations",
      "Guidance is always fake",
      "Past earnings never matter",
      "Only retail traders read guidance",
    ],
    correctIndex: 0,
    explanation:
      "Prices discount expected future cash flows. Guidance resets those expectations.",
    skill: "news",
    difficulty: 3,
  },
  {
    id: "q-resistance",
    prompt: "Resistance on a chart is best described as:",
    options: [
      "A zone where selling pressure often appears",
      "The company’s warehouse inventory",
      "A risk-free return",
      "Always a short-sale signal",
    ],
    correctIndex: 0,
    explanation:
      "Resistance is where supply has capped advances before — not a crystal ball.",
    skill: "technical",
    difficulty: 3,
  },
  {
    id: "q-rsi-idea",
    prompt: "RSI near 75–80 most often hints that:",
    options: [
      "Price may be stretched to the upside short-term",
      "Bankruptcy is certain",
      "Volume is exactly zero",
      "Dividends will be cut tomorrow",
    ],
    correctIndex: 0,
    explanation:
      "High RSI can mean overbought conditions — a warning, not an automatic short.",
    skill: "technical",
    difficulty: 3,
  },
  {
    id: "q-margin",
    prompt: "Rising profit margins usually mean the company is:",
    options: [
      "Keeping more profit from each dollar of sales",
      "Always safer than cash",
      "Immune to competition",
      "Guaranteed to beat the market next year",
    ],
    correctIndex: 0,
    explanation:
      "Margins show how efficiently sales turn into profit — a key fundamental signal.",
    skill: "fundamental",
    difficulty: 3,
  },
  {
    id: "q-confirmation",
    prompt: "A breakout is more trustworthy when:",
    options: [
      "Volume dries up",
      "Volume expands with the move",
      "No news exists for 10 years",
      "The CEO tweets emojis",
    ],
    correctIndex: 1,
    explanation:
      "Participation (volume) helps confirm that a breakout has real demand behind it.",
    skill: "patterns",
    difficulty: 3,
  },

  // —— Advanced / expert (4–5) ——
  {
    id: "q-multiple-compression",
    prompt: "Earnings rise but the stock falls. A common explanation is:",
    options: [
      "Charts ignore fundamentals always",
      "Valuation multiples compressed (investors pay less per earnings dollar)",
      "Volume becomes illegal",
      "Support levels delete themselves",
    ],
    correctIndex: 1,
    explanation:
      "Price = earnings × multiple. If the multiple shrinks faster than earnings grow, price can drop.",
    skill: "fundamental",
    difficulty: 4,
  },
  {
    id: "q-divergence",
    prompt: "Price makes a new high but RSI makes a lower high. Traders call this:",
    options: [
      "Bullish confirmation",
      "Bearish divergence (momentum lagging price)",
      "A stock split",
      "Dollar-cost averaging",
    ],
    correctIndex: 1,
    explanation:
      "Divergence warns that upside momentum may be fading even as price prints highs.",
    skill: "technical",
    difficulty: 4,
  },
  {
    id: "q-liquidity",
    prompt: "In a panic, thin liquidity most often causes:",
    options: [
      "Tighter spreads and calmer prices",
      "Wider spreads and sharper air-pocket moves",
      "Guaranteed mean reversion in 1 hour",
      "Zero impact on execution",
    ],
    correctIndex: 1,
    explanation:
      "Few buyers/sellers → small orders move price a lot. Liquidity risk is real.",
    skill: "risk",
    difficulty: 4,
  },
  {
    id: "q-regime",
    prompt: "A strategy that crushed it in a low-volatility bull market may fail when:",
    options: [
      "Nothing ever changes in markets",
      "The market regime shifts (vol spikes, correlations rise)",
      "Candles become green only",
      "P/E ratios are banned",
    ],
    correctIndex: 1,
    explanation:
      "Edge is regime-dependent. Rising vol and correlation can break calm-market playbooks.",
    skill: "risk",
    difficulty: 5,
  },
  {
    id: "q-expectation-gap",
    prompt: "A “good” earnings beat can still sell off if:",
    options: [
      "Results were already priced in or guidance disappoints",
      "Charts cannot display numbers",
      "Volume indicators turn purple",
      "Support always fails on Fridays",
    ],
    correctIndex: 0,
    explanation:
      "Markets trade the gap vs expectations — not the press-release headline alone.",
    skill: "news",
    difficulty: 5,
  },
  {
    id: "q-asymmetric",
    prompt: "An asymmetric risk/reward setup means:",
    options: [
      "Upside and downside are identical",
      "Potential gain is meaningfully larger than potential loss if wrong",
      "You skip stop-losses forever",
      "Diversification is unnecessary",
    ],
    correctIndex: 1,
    explanation:
      "Pros look for skewed payoffs: limited downside vs attractive upside — not coin flips.",
    skill: "risk",
    difficulty: 5,
  },
];

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

function interestScore(
  scenario: Scenario,
  interests: InterestCategory[] | undefined,
): number {
  if (!interests?.length || interests.includes("beginner-mix")) return 1;

  const hay = [
    scenario.ticker,
    scenario.company,
    scenario.sector,
    scenario.industry,
    scenario.overview,
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  for (const id of interests) {
    const cat = INTEREST_CATEGORIES.find((c) => c.id === id);
    if (!cat) continue;
    if (cat.tickers.includes(scenario.ticker)) score += 4;
    for (const kw of cat.keywords) {
      if (hay.includes(kw.toLowerCase())) {
        score += 1;
        break;
      }
    }
  }
  return score;
}

/** Soft difficulty band for stock scenarios by experience. */
function scenarioDifficultyBand(bias: number): { min: number; max: number } {
  if (bias <= 1) return { min: 1, max: 2 };
  if (bias === 2) return { min: 1, max: 3 };
  if (bias === 3) return { min: 2, max: 4 };
  return { min: 3, max: 5 };
}

/**
 * Pick scenarios for a mode. When interests are set, bias toward matching
 * tickers/sectors (~70%) while still sprinkling outside picks (~30%).
 * Difficulty is skewed by experience (bias 1–4).
 */
export function getScenariosForMode(
  mode: "daily" | "endless" | "events",
  count: number,
  difficultyBias = 2,
  interests?: InterestCategory[],
): Scenario[] {
  let pool = [...SCENARIOS];
  if (mode === "events") {
    pool = pool.filter((s) => s.eventTag);
  }

  const band = scenarioDifficultyBand(difficultyBias);
  const inBand = pool.filter(
    (s) => s.difficulty >= band.min && s.difficulty <= band.max,
  );
  // Prefer in-band; fall back to full pool if too thin
  const working = inBand.length >= Math.min(3, count) ? inBand : pool;

  const ranked = working
    .map((s) => ({
      s,
      interest: interestScore(s, interests),
      // Stronger penalty for being outside the player's band
      difficultyGap:
        Math.abs(s.difficulty - difficultyBias) +
        (s.difficulty < band.min || s.difficulty > band.max ? 3 : 0),
      jitter: Math.random(),
    }))
    .sort(
      (a, b) =>
        a.difficultyGap - b.difficultyGap ||
        b.interest - a.interest ||
        a.jitter - b.jitter,
    );
  const preferred = ranked.filter((r) => r.interest > 0).map((r) => r.s);
  const other = ranked.filter((r) => r.interest === 0).map((r) => r.s);
  // If nothing matched (or beginner-mix), use full ranked order
  const hasBias =
    !!interests?.length &&
    !interests.includes("beginner-mix") &&
    preferred.length > 0;

  const picked: Scenario[] = [];
  const used = new Set<string>();

  const take = (list: Scenario[], n: number) => {
    for (const s of list) {
      if (picked.length >= n) break;
      if (used.has(s.id)) continue;
      picked.push(s);
      used.add(s.id);
    }
  };

  if (hasBias) {
    const preferredSlots = Math.max(1, Math.round(count * 0.7));
    take(preferred, preferredSlots);
    take(other.length ? other : ranked.map((r) => r.s), count);
  } else {
    take(
      ranked.map((r) => r.s),
      count,
    );
  }

  while (picked.length < count) {
    const s = SCENARIOS[picked.length % SCENARIOS.length];
    picked.push(s);
  }
  return picked;
}

/** Concept question difficulty band by onboarding experience. */
export function conceptDifficultyBand(
  experience: ExperienceLevel,
): { min: number; max: number; target: number } {
  switch (experience) {
    case "beginner":
      return { min: 1, max: 2, target: 1 };
    case "basic":
      return { min: 1, max: 3, target: 2 };
    case "invested":
      return { min: 2, max: 4, target: 3 };
    case "advanced":
      return { min: 3, max: 5, target: 4 };
  }
}

/**
 * Pick concept questions matched to the player's experience level.
 * Beginners get simple vocabulary / chart basics; experts get regime & valuation nuance.
 */
export function getConceptQuestions(
  count: number,
  experience: ExperienceLevel = "basic",
): ConceptQuestion[] {
  const { min, max, target } = conceptDifficultyBand(experience);
  let pool = CONCEPT_QUESTIONS.filter(
    (q) => q.difficulty >= min && q.difficulty <= max,
  );
  if (pool.length < count) {
    pool = [...CONCEPT_QUESTIONS];
  }

  const ranked = [...pool].sort((a, b) => {
    const da = Math.abs(a.difficulty - target);
    const db = Math.abs(b.difficulty - target);
    return da - db || Math.random() - 0.5;
  });

  // Soft shuffle within similarly close difficulties
  const picked: ConceptQuestion[] = [];
  const used = new Set<string>();
  for (const q of ranked) {
    if (picked.length >= count) break;
    if (used.has(q.id)) continue;
    picked.push(q);
    used.add(q.id);
  }
  return picked;
}
