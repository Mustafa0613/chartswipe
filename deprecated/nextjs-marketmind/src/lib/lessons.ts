import type { AcademyUnit } from "./neko-types";

export const ACADEMY_PATH: AcademyUnit[] = [
  {
    id: "unit-1",
    level: 1,
    title: "Stock Basics",
    color: "#C8B6FF",
    lessons: [
      {
        id: "l1-what-is-stock",
        title: "What is a stock?",
        description: "Own a tiny slice of a company",
        kind: "concept",
        xpReward: 20,
        skill: "fundamental",
      },
      {
        id: "l1-bull-bear",
        title: "Bull vs Bear",
        description: "Market moods in plain language",
        kind: "concept",
        xpReward: 20,
        skill: "psychology",
      },
      {
        id: "l1-reading-charts",
        title: "Reading charts",
        description: "Lines, trends, and time",
        kind: "concept",
        xpReward: 22,
        skill: "technical",
      },
      {
        id: "l1-first-predict",
        title: "Your first prediction",
        description: "Trade with Neko at your side",
        kind: "practice",
        xpReward: 40,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-2",
    level: 2,
    title: "Technical Analysis",
    color: "#AEE7FF",
    lessons: [
      {
        id: "l2-support",
        title: "Support & Resistance",
        description: "Where prices like to pause",
        kind: "concept",
        xpReward: 25,
        skill: "technical",
      },
      {
        id: "l2-trends",
        title: "Trends",
        description: "Up, down, and sideways stories",
        kind: "concept",
        xpReward: 25,
        skill: "patterns",
      },
      {
        id: "l2-patterns",
        title: "Chart patterns",
        description: "Shapes that hint at moves",
        kind: "concept",
        xpReward: 28,
        skill: "patterns",
      },
      {
        id: "l2-practice",
        title: "Chart challenge",
        description: "Predict using the tape",
        kind: "practice",
        xpReward: 45,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-3",
    level: 3,
    title: "Company Analysis",
    color: "#FFD37A",
    lessons: [
      {
        id: "l3-revenue",
        title: "Revenue",
        description: "How companies earn money",
        kind: "concept",
        xpReward: 28,
        skill: "fundamental",
      },
      {
        id: "l3-earnings",
        title: "Earnings",
        description: "Profit, guidance, surprises",
        kind: "concept",
        xpReward: 28,
        skill: "fundamental",
      },
      {
        id: "l3-valuation",
        title: "Valuation",
        description: "Is the price fair?",
        kind: "concept",
        xpReward: 30,
        skill: "research",
      },
      {
        id: "l3-boss",
        title: "History boss battle",
        description: "A famous market moment",
        kind: "practice",
        xpReward: 60,
        practiceMode: "events",
      },
    ],
  },
  {
    id: "unit-4",
    level: 4,
    title: "Volume & Momentum",
    color: "#9EEBCF",
    lessons: [
      {
        id: "l4-volume",
        title: "What is volume?",
        description: "How many shares changed hands",
        kind: "concept",
        xpReward: 28,
        skill: "technical",
      },
      {
        id: "l4-confirmation",
        title: "Volume confirmation",
        description: "Moves with conviction vs quiet drifts",
        kind: "concept",
        xpReward: 28,
        skill: "technical",
      },
      {
        id: "l4-momentum",
        title: "Momentum basics",
        description: "When strength keeps rolling",
        kind: "concept",
        xpReward: 30,
        skill: "patterns",
      },
      {
        id: "l4-practice",
        title: "Momentum challenge",
        description: "Spot strength on the chart",
        kind: "practice",
        xpReward: 48,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-5",
    level: 5,
    title: "Diversification",
    color: "#FFB4A2",
    lessons: [
      {
        id: "l5-eggs",
        title: "Don't put all eggs in one basket",
        description: "Why spreading risk matters",
        kind: "concept",
        xpReward: 28,
        skill: "risk",
      },
      {
        id: "l5-etfs",
        title: "ETFs explained",
        description: "Baskets of stocks in one share",
        kind: "concept",
        xpReward: 28,
        skill: "fundamental",
      },
      {
        id: "l5-correlation",
        title: "Moving together",
        description: "When holdings rise and fall as a pack",
        kind: "concept",
        xpReward: 30,
        skill: "risk",
      },
      {
        id: "l5-practice",
        title: "Portfolio practice",
        description: "Think in baskets, not one stock",
        kind: "practice",
        xpReward: 48,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-6",
    level: 6,
    title: "Risk Management",
    color: "#F6C1FF",
    lessons: [
      {
        id: "l6-position-size",
        title: "Position size",
        description: "How much to risk on one idea",
        kind: "concept",
        xpReward: 30,
        skill: "risk",
      },
      {
        id: "l6-risk-reward",
        title: "Risk vs reward",
        description: "Is the upside worth the downside?",
        kind: "concept",
        xpReward: 30,
        skill: "risk",
      },
      {
        id: "l6-drawdowns",
        title: "Drawdowns",
        description: "Staying calm when prices fall",
        kind: "concept",
        xpReward: 32,
        skill: "psychology",
      },
      {
        id: "l6-practice",
        title: "Risk challenge",
        description: "Protect capital while you learn",
        kind: "practice",
        xpReward: 50,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-7",
    level: 7,
    title: "Market Psychology",
    color: "#B8F2E6",
    lessons: [
      {
        id: "l7-fomo",
        title: "FOMO & fear",
        description: "Emotions that push bad timing",
        kind: "concept",
        xpReward: 30,
        skill: "psychology",
      },
      {
        id: "l7-herd",
        title: "Herd behavior",
        description: "Following the crowd carefully",
        kind: "concept",
        xpReward: 30,
        skill: "psychology",
      },
      {
        id: "l7-patience",
        title: "Patience pays",
        description: "Waiting for clearer setups",
        kind: "concept",
        xpReward: 32,
        skill: "psychology",
      },
      {
        id: "l7-practice",
        title: "Mindset challenge",
        description: "Stay cool under pressure",
        kind: "practice",
        xpReward: 50,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-8",
    level: 8,
    title: "News & Catalysts",
    color: "#FFE5A0",
    lessons: [
      {
        id: "l8-headlines",
        title: "Reading headlines",
        description: "Separate noise from signal",
        kind: "concept",
        xpReward: 32,
        skill: "news",
      },
      {
        id: "l8-guidance",
        title: "Guidance & surprises",
        description: "Why expectations move prices",
        kind: "concept",
        xpReward: 32,
        skill: "news",
      },
      {
        id: "l8-catalysts",
        title: "Catalysts",
        description: "Events that can spark big moves",
        kind: "concept",
        xpReward: 35,
        skill: "research",
      },
      {
        id: "l8-practice",
        title: "News challenge",
        description: "React to stories the smart way",
        kind: "practice",
        xpReward: 55,
        practiceMode: "events",
      },
    ],
  },
  {
    id: "unit-9",
    level: 9,
    title: "Options Basics",
    color: "#C5D6FF",
    lessons: [
      {
        id: "l9-what-are-options",
        title: "What are options?",
        description: "Contracts, not ownership slices",
        kind: "concept",
        xpReward: 35,
        skill: "risk",
      },
      {
        id: "l9-calls-puts",
        title: "Calls and puts",
        description: "Bullish and bearish contracts",
        kind: "concept",
        xpReward: 35,
        skill: "fundamental",
      },
      {
        id: "l9-premium",
        title: "Premium & time",
        description: "Why options lose value over time",
        kind: "concept",
        xpReward: 38,
        skill: "risk",
      },
      {
        id: "l9-practice",
        title: "Options quiz battle",
        description: "Check your contract IQ",
        kind: "practice",
        xpReward: 60,
        practiceMode: "endless",
      },
    ],
  },
  {
    id: "unit-10",
    level: 10,
    title: "Macro Markets",
    color: "#D4F5A5",
    lessons: [
      {
        id: "l10-rates",
        title: "Interest rates",
        description: "How borrowing costs ripple out",
        kind: "concept",
        xpReward: 38,
        skill: "research",
      },
      {
        id: "l10-inflation",
        title: "Inflation",
        description: "When money buys less over time",
        kind: "concept",
        xpReward: 38,
        skill: "fundamental",
      },
      {
        id: "l10-sectors",
        title: "Sectors & cycles",
        description: "Different industries, different seasons",
        kind: "concept",
        xpReward: 40,
        skill: "research",
      },
      {
        id: "l10-finale",
        title: "MarketMind finale",
        description: "Put it all together with Neko",
        kind: "practice",
        xpReward: 75,
        practiceMode: "events",
      },
    ],
  },
];

export const LESSON_CONTENT: Record<
  string,
  { tips: string[]; quiz?: { prompt: string; options: string[]; correct: number; explain: string } }
> = {
  "l1-what-is-stock": {
    tips: [
      "A stock is a small ownership slice of a company.",
      "If the company grows more valuable, your slice can too.",
      "Prices move because buyers and sellers disagree about the future.",
    ],
    quiz: {
      prompt: "Owning a stock means you:",
      options: [
        "Lent money to the company",
        "Own a small piece of the company",
        "Control the company's bank account",
        "Guaranteed a profit",
      ],
      correct: 1,
      explain: "Shares represent ownership — not a loan, and never a guaranteed win.",
    },
  },
  "l1-bull-bear": {
    tips: [
      "Bullish = you expect prices to rise.",
      "Bearish = you expect prices to fall.",
      "Markets swing between hope and fear — Neko helps you notice which is driving the move.",
    ],
    quiz: {
      prompt: "A 'bearish' view means you think the stock will:",
      options: ["Go up", "Go down", "Stay exactly flat forever", "Pay a dividend tomorrow"],
      correct: 1,
      explain: "Bearish = expecting weaker prices ahead.",
    },
  },
  "l1-reading-charts": {
    tips: [
      "Charts show price over time — the story so far.",
      "An uptrend makes higher highs and higher lows.",
      "Always remember: the future is hidden until you predict!",
    ],
    quiz: {
      prompt: "A chart primarily shows:",
      options: [
        "Company employee count",
        "Price over time",
        "Your brokerage password",
        "Guaranteed future prices",
      ],
      correct: 1,
      explain: "Charts visualize historical price action so you can study patterns — not see the future.",
    },
  },
  "l2-support": {
    tips: [
      "Support is a price zone where buyers often show up.",
      "Resistance is where sellers often appear.",
      "Breaks of support/resistance can signal a new chapter.",
    ],
    quiz: {
      prompt: "Support is best described as:",
      options: [
        "A government bailout",
        "A zone where buying interest often appears",
        "The CEO's salary",
        "An analyst email",
      ],
      correct: 1,
      explain: "Support is a demand zone — prices often bounce there (until they don't).",
    },
  },
  "l2-trends": {
    tips: [
      "Trends are the market's current 'mood direction'.",
      "Fighting a strong trend is hard mode.",
      "Sideways markets need patience more than heroics.",
    ],
    quiz: {
      prompt: "An uptrend usually shows:",
      options: [
        "Lower highs and lower lows",
        "Higher highs and higher lows",
        "A perfectly flat line forever",
        "Only news headlines",
      ],
      correct: 1,
      explain: "Uptrends climb with higher highs and higher lows — the tape's upward story.",
    },
  },
  "l2-patterns": {
    tips: [
      "Patterns are repeating shapes in price action.",
      "They are clues, not crystal balls.",
      "Combine patterns with company facts for stronger calls.",
    ],
    quiz: {
      prompt: "Chart patterns are best treated as:",
      options: [
        "Guaranteed predictions",
        "Clues that need confirmation",
        "Legal contracts",
        "Company balance sheets",
      ],
      correct: 1,
      explain: "Patterns hint at possible moves — always confirm with other evidence.",
    },
  },
  "l3-revenue": {
    tips: [
      "Revenue = top-line sales before costs.",
      "Growing revenue often fuels optimism.",
      "Ask: is growth sustainable or a one-time spike?",
    ],
    quiz: {
      prompt: "Revenue is best described as:",
      options: [
        "Profit after all costs",
        "Total sales before costs",
        "The stock's daily volume",
        "Interest rates",
      ],
      correct: 1,
      explain: "Revenue is the top line — money from sales before expenses are subtracted.",
    },
  },
  "l3-earnings": {
    tips: [
      "Earnings = what's left after costs.",
      "Guidance can move stocks more than past results.",
      "Surprises happen when reality ≠ expectations.",
    ],
    quiz: {
      prompt: "Earnings surprises happen when:",
      options: [
        "The stock splits",
        "Results differ from what investors expected",
        "Volume hits zero",
        "The market is closed",
      ],
      correct: 1,
      explain: "Markets react when reported results beat or miss expectations.",
    },
  },
  "l3-valuation": {
    tips: [
      "Valuation asks: what are you paying for future cash?",
      "A great company can still be an expensive stock.",
      "Cheap isn't always a bargain if the business is breaking.",
    ],
    quiz: {
      prompt: "Valuation mainly asks:",
      options: [
        "How many employees work there",
        "Whether the price looks fair for future cash",
        "What color the logo is",
        "Whether volume is high today",
      ],
      correct: 1,
      explain: "Valuation compares price to the business's future earning power.",
    },
  },
  "l4-volume": {
    tips: [
      "Volume counts how many shares traded in a period.",
      "High volume often means stronger conviction behind a move.",
      "Quiet volume can mean a move is less trusted by the crowd.",
    ],
    quiz: {
      prompt: "Volume measures:",
      options: [
        "Company profits",
        "How many shares changed hands",
        "Interest rates",
        "CEO speeches",
      ],
      correct: 1,
      explain: "Volume is trading activity — shares bought and sold — not company earnings.",
    },
  },
  "l4-confirmation": {
    tips: [
      "A breakout with rising volume is often more believable.",
      "A big price jump on tiny volume can fade quickly.",
      "Neko's tip: ask 'who is participating?' not only 'where did price go?'",
    ],
    quiz: {
      prompt: "A price breakout with rising volume often suggests:",
      options: [
        "The move has weaker participation",
        "More conviction behind the move",
        "Earnings are guaranteed next week",
        "Support no longer exists",
      ],
      correct: 1,
      explain: "Rising volume can confirm that more traders agree with the move.",
    },
  },
  "l4-momentum": {
    tips: [
      "Momentum means recent winners often keep winning for a while.",
      "It can reverse suddenly — momentum is not a promise.",
      "Use momentum with risk rules so you don't chase blindly.",
    ],
    quiz: {
      prompt: "Momentum investing focuses on:",
      options: [
        "Only dividend yield",
        "Recent strength continuing for a stretch",
        "Ignoring the chart completely",
        "Guaranteed long-term returns",
      ],
      correct: 1,
      explain: "Momentum watches recent strength — useful, but never a guarantee.",
    },
  },
  "l5-eggs": {
    tips: [
      "Putting everything in one stock concentrates risk.",
      "Diversification spreads risk across different ideas.",
      "It won't remove all losses — it aims to soften single-company shocks.",
    ],
    quiz: {
      prompt: "Diversification mainly helps by:",
      options: [
        "Guaranteeing profits",
        "Spreading risk across more holdings",
        "Removing the need to research",
        "Making charts unnecessary",
      ],
      correct: 1,
      explain: "Spreading money across holdings reduces the damage from one bad outcome.",
    },
  },
  "l5-etfs": {
    tips: [
      "An ETF holds a basket of stocks (or bonds) in one share.",
      "ETFs make diversification easier for beginners.",
      "Still check what is inside — baskets can be concentrated too.",
    ],
    quiz: {
      prompt: "An ETF is typically:",
      options: [
        "A single private company's bank account",
        "A share that tracks a basket of holdings",
        "A government tax form",
        "A type of chart pattern",
      ],
      correct: 1,
      explain: "ETFs package many holdings into one tradable share.",
    },
  },
  "l5-correlation": {
    tips: [
      "Correlated holdings often move in the same direction.",
      "True diversification mixes things that don't always move together.",
      "In a panic, many assets can fall together — plan for that too.",
    ],
    quiz: {
      prompt: "If two stocks are highly correlated, they tend to:",
      options: [
        "Never change price",
        "Move in similar directions often",
        "Always pay the same dividend",
        "Belong to the same CEO",
      ],
      correct: 1,
      explain: "High correlation means they often rise and fall together — less true diversification.",
    },
  },
  "l6-position-size": {
    tips: [
      "Position size = how much of your capital sits in one idea.",
      "Smaller sizes help you survive being wrong.",
      "Neko's rule: never bet the whole farm on one prediction.",
    ],
    quiz: {
      prompt: "A smaller position size usually means:",
      options: [
        "Higher guaranteed returns",
        "Less damage if that idea is wrong",
        "You skip research",
        "Volume automatically rises",
      ],
      correct: 1,
      explain: "Sizing down limits how hard one mistake can hit your practice portfolio.",
    },
  },
  "l6-risk-reward": {
    tips: [
      "Risk/reward compares possible loss to possible gain.",
      "Chasing tiny upside with huge downside is a rough trade.",
      "Good setups often offer more reward than you risk.",
    ],
    quiz: {
      prompt: "A healthy risk/reward mindset asks:",
      options: [
        "Only how loud the headlines are",
        "Whether upside is worth the downside",
        "Whether the logo looks cool",
        "Whether friends already bought",
      ],
      correct: 1,
      explain: "Compare what you might lose with what you might gain before you click.",
    },
  },
  "l6-drawdowns": {
    tips: [
      "A drawdown is a drop from a recent peak.",
      "Every investor sees drawdowns — the skill is surviving them.",
      "Panic selling at the bottom often locks in the pain.",
    ],
    quiz: {
      prompt: "A drawdown is:",
      options: [
        "A company hiring spree",
        "A decline from a recent high",
        "A new stock ticker",
        "An options expiration date",
      ],
      correct: 1,
      explain: "Drawdowns measure how far price (or a portfolio) has fallen from a peak.",
    },
  },
  "l7-fomo": {
    tips: [
      "FOMO = fear of missing out — chasing after a big run.",
      "Fear can make you sell winners too early or freeze at bottoms.",
      "Pause, check your plan, then act — emotions hate checklists.",
    ],
    quiz: {
      prompt: "FOMO often leads investors to:",
      options: [
        "Carefully wait for their plan",
        "Chase prices after a big move",
        "Ignore the market forever",
        "Only buy government bonds",
      ],
      correct: 1,
      explain: "FOMO pushes late chasing — better to wait for setups that fit your rules.",
    },
  },
  "l7-herd": {
    tips: [
      "Herd behavior means copying the crowd.",
      "Crowds can be right in trends — and wrong at extremes.",
      "Ask: am I thinking, or just following?",
    ],
    quiz: {
      prompt: "Herd behavior means:",
      options: [
        "Ignoring everyone always",
        "Copying what the crowd is doing",
        "Only reading annual reports",
        "Setting stop prices",
      ],
      correct: 1,
      explain: "Herding is following the crowd — useful to notice, risky to obey blindly.",
    },
  },
  "l7-patience": {
    tips: [
      "Not every day needs a trade.",
      "Waiting for clearer setups is a real skill.",
      "Boredom is not a signal — conviction is.",
    ],
    quiz: {
      prompt: "Patient investing often means:",
      options: [
        "Trading every minute",
        "Waiting for setups that fit your plan",
        "Never looking at charts",
        "Buying whatever is trending on social media",
      ],
      correct: 1,
      explain: "Patience = selective action, not constant clicking.",
    },
  },
  "l8-headlines": {
    tips: [
      "Headlines grab attention — details decide truth.",
      "Ask: is this new information or recycled noise?",
      "One dramatic title rarely equals a full investment thesis.",
    ],
    quiz: {
      prompt: "A smart reaction to a flashy headline is to:",
      options: [
        "Buy instantly without reading",
        "Check facts and context before acting",
        "Ignore all news forever",
        "Sell every stock you own",
      ],
      correct: 1,
      explain: "Slow down, verify, then decide — headlines are starters, not finish lines.",
    },
  },
  "l8-guidance": {
    tips: [
      "Guidance is management's outlook for the future.",
      "Stocks can fall on 'good' earnings if guidance disappoints.",
      "Markets price expectations — surprises move them.",
    ],
    quiz: {
      prompt: "Guidance refers to:",
      options: [
        "Yesterday's closing price only",
        "Management's outlook for the future",
        "A chart pattern name",
        "Brokerage fees",
      ],
      correct: 1,
      explain: "Guidance is forward-looking commentary that shapes expectations.",
    },
  },
  "l8-catalysts": {
    tips: [
      "A catalyst is an event that can spark a bigger move.",
      "Examples: earnings, product launches, policy changes.",
      "Not every catalyst is bullish — some are warnings.",
    ],
    quiz: {
      prompt: "A market catalyst is:",
      options: [
        "Always a guaranteed profit",
        "An event that can spark a larger price move",
        "A type of ETF",
        "Only a dividend payment",
      ],
      correct: 1,
      explain: "Catalysts are events that can change the story — for better or worse.",
    },
  },
  "l9-what-are-options": {
    tips: [
      "Options are contracts with rights, not automatic ownership of shares.",
      "They can expire worthless — timing matters a lot.",
      "This lesson is education only — options are advanced and risky.",
    ],
    quiz: {
      prompt: "An option is best described as:",
      options: [
        "A free gift of shares forever",
        "A contract with rights that can expire",
        "A company savings account",
        "A chart trendline",
      ],
      correct: 1,
      explain: "Options are time-limited contracts — they can expire with no value left.",
    },
  },
  "l9-calls-puts": {
    tips: [
      "A call can benefit if the stock rises (with other factors).",
      "A put can benefit if the stock falls (with other factors).",
      "Both still involve risk, costs, and timing — not magic switches.",
    ],
    quiz: {
      prompt: "A put option is generally associated with:",
      options: [
        "Expecting prices to rise only",
        "A view that prices may fall",
        "Owning the company's factories",
        "Ignoring expiration dates",
      ],
      correct: 1,
      explain: "Puts are often used when someone expects weakness — still not a guarantee.",
    },
  },
  "l9-premium": {
    tips: [
      "Premium is the price you pay for an option.",
      "Time decay means many options lose value as expiration nears.",
      "Paying premium means you need enough move (and luck on timing) to profit.",
    ],
    quiz: {
      prompt: "Option premium is:",
      options: [
        "A free government refund",
        "The price paid for the option contract",
        "The company's revenue",
        "Daily trading volume",
      ],
      correct: 1,
      explain: "Premium is what the contract costs — and time can erode that value.",
    },
  },
  "l10-rates": {
    tips: [
      "Interest rates affect borrowing costs for companies and buyers.",
      "Higher rates can pressure growth stocks and housing-sensitive names.",
      "Rate changes ripple through the whole market, not just banks.",
    ],
    quiz: {
      prompt: "When interest rates rise, borrowing usually becomes:",
      options: [
        "Cheaper for everyone",
        "More expensive",
        "Illegal",
        "Unrelated to markets",
      ],
      correct: 1,
      explain: "Higher rates mean higher borrowing costs — that can cool spending and valuations.",
    },
  },
  "l10-inflation": {
    tips: [
      "Inflation means prices for goods and services rise over time.",
      "Mild inflation is common; very high inflation hurts planning.",
      "Some businesses can raise prices; others get squeezed.",
    ],
    quiz: {
      prompt: "Inflation means:",
      options: [
        "Money buys more over time",
        "Money buys less over time as prices rise",
        "Stocks never fall",
        "Volume always doubles",
      ],
      correct: 1,
      explain: "Inflation erodes purchasing power — the same dollars buy fewer goods.",
    },
  },
  "l10-sectors": {
    tips: [
      "Sectors group similar industries (tech, energy, healthcare…).",
      "Different sectors lead in different economic seasons.",
      "Rotation = money flowing from one sector story to another.",
    ],
    quiz: {
      prompt: "Market sectors are:",
      options: [
        "Random stock tickers only",
        "Groups of similar industries",
        "Option strike prices",
        "Daily volume bars",
      ],
      correct: 1,
      explain: "Sectors cluster related businesses so you can compare themes and cycles.",
    },
  },
};

export function flattenLessons() {
  return ACADEMY_PATH.flatMap((u) =>
    u.lessons.map((lesson, idx) => ({
      ...lesson,
      unitId: u.id,
      unitTitle: u.title,
      unitColor: u.color,
      unitLevel: u.level,
      indexInUnit: idx,
    })),
  );
}

export function getLessonById(id: string) {
  return flattenLessons().find((l) => l.id === id);
}
