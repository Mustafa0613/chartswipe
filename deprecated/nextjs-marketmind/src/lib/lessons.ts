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
      "Share prices move when buyers and sellers disagree about future value.",
      "Owning equity is not the same as lending money (bonds) or controlling operations.",
    ],
    quiz: {
      prompt:
        "You buy 10 shares of a public company. Which statement is most accurate?",
      options: [
        "You lent the company money and are owed fixed interest",
        "You own a proportional claim on the firm’s residual value",
        "You can spend from the company’s operating cash without a vote",
        "Your return is contractually capped like a bond coupon",
      ],
      correct: 1,
      explain:
        "Equity is ownership of residual value. Bonds are lending; stock does not guarantee interest or give you the company’s bank account.",
    },
  },
  "l1-bull-bear": {
    tips: [
      "Bullish = you expect prices to rise; bearish = you expect them to fall.",
      "Sentiment can flip even when the business itself barely changed.",
      "A bearish thesis is about expected price path — not about dividends or calendar events alone.",
    ],
    quiz: {
      prompt:
        "A trader is “bearish” on a stock into next month. What does that imply?",
      options: [
        "They expect the firm to raise its dividend immediately",
        "They expect the share price path to weaken from here",
        "They expect volume to fall to zero",
        "They expect the stock to trade sideways with no risk",
      ],
      correct: 1,
      explain:
        "Bearish = expecting lower prices ahead. It is not a claim about dividends, volume floors, or risk-free sideways action.",
    },
  },
  "l1-reading-charts": {
    tips: [
      "Charts plot historical price against time — the tape so far.",
      "An uptrend typically prints higher highs and higher lows.",
      "Charts never show the future; they only organize what already traded.",
    ],
    quiz: {
      prompt:
        "Price just made a higher high, then pulled back to a higher low than the prior swing. What structure does that most resemble?",
      options: [
        "A classic downtrend of lower highs and lower lows",
        "An uptrend sequence of higher highs and higher lows",
        "Proof that next week’s close is already known",
        "A chart that mainly tracks headcount, not price",
      ],
      correct: 1,
      explain:
        "Higher highs + higher lows define an uptrend. Charts still only show history — never a guaranteed future close.",
    },
  },
  "l2-support": {
    tips: [
      "Support is a demand zone where buying often appears; resistance is a supply zone.",
      "These zones are probabilistic — they fail when flows overwhelm them.",
      "A clean break of support can flip that level into resistance later.",
    ],
    quiz: {
      prompt:
        "Price slices through a long-held support zone on heavy selling. The most careful interpretation is:",
      options: [
        "Support is permanently guaranteed forever after any bounce",
        "Demand failed there for now — the level may later act as resistance",
        "Support only exists if an analyst emails a target",
        "Breaks of support never change how traders mark the chart",
      ],
      correct: 1,
      explain:
        "Broken support is a failed demand zone and often gets retested as resistance. Zones are not promises.",
    },
  },
  "l2-trends": {
    tips: [
      "Trends show the dominant directional pressure on the tape.",
      "Fighting a strong trend raises the odds you are early and wrong.",
      "Sideways ranges reward patience more than forced directional bets.",
    ],
    quiz: {
      prompt:
        "In a clear downtrend of lower highs and lower lows, buying every dip without a structure change is risky mainly because:",
      options: [
        "Downtrends always reverse on the next open",
        "You are fighting prevailing pressure until the structure actually breaks",
        "Sideways markets never exist after a downtrend",
        "Trend direction is decided only by headlines, never price swings",
      ],
      correct: 1,
      explain:
        "Trend structure matters: fading a clean downtrend without a break of lower-high / lower-low logic is hard mode.",
    },
  },
  "l2-patterns": {
    tips: [
      "Patterns are recurring shapes in price — clues, not contracts.",
      "They need confirmation from context: volume, levels, fundamentals.",
      "Treating a pattern as a guaranteed outcome is how traps get set.",
    ],
    quiz: {
      prompt:
        "You spot a textbook continuation pattern. The disciplined next step is:",
      options: [
        "Treat the pattern as a legally binding forecast",
        "Use it as a hypothesis and wait for confirming evidence",
        "Ignore price and only read the balance sheet",
        "Assume every similar shape wins with identical timing",
      ],
      correct: 1,
      explain:
        "Patterns are probabilistic clues. Confirm with other evidence before sizing a trade.",
    },
  },
  "l3-revenue": {
    tips: [
      "Revenue is top-line sales before costs — not profit.",
      "Growth can look strong from one-time spikes; ask if it can repeat.",
      "Rising revenue with collapsing margins can still destroy earnings.",
    ],
    quiz: {
      prompt:
        "Company A’s revenue jumps 40% after a one-off contract, while margins shrink. What is the sharpest read?",
      options: [
        "Revenue equals profit after all costs",
        "Top-line growth happened, but sustainability and quality still need checking",
        "Revenue growth always means the stock must rise next week",
        "Revenue and daily share volume are the same number",
      ],
      correct: 1,
      explain:
        "Revenue is sales before costs. A spike can be temporary; quality of growth matters as much as the percentage.",
    },
  },
  "l3-earnings": {
    tips: [
      "Earnings are what remains after costs.",
      "Markets trade expectations — guidance and surprises often move price more than the raw print.",
      "A “beat” can still sell off if the forward outlook disappoints.",
    ],
    quiz: {
      prompt:
        "A company beats last quarter’s earnings but cuts next-year guidance. Stocks often fall because:",
      options: [
        "Past results always matter more than the outlook",
        "Price embeds expectations — weaker forward guidance can outweigh the beat",
        "Earnings surprises only happen when volume hits zero",
        "Guidance never affects valuation after a beat",
      ],
      correct: 1,
      explain:
        "Markets price the future. Missed or cut guidance can dominate a look-back beat.",
    },
  },
  "l3-valuation": {
    tips: [
      "Valuation asks what you pay today for expected future cash.",
      "A great business can still be a poor buy at an extreme price.",
      "A “cheap” multiple is not a bargain if earnings are about to collapse.",
    ],
    quiz: {
      prompt:
        "Why can a widely admired company still be a bad investment at today’s price?",
      options: [
        "Valuation only cares about logo color and headcount",
        "You may be overpaying relative to realistic future cash generation",
        "Great companies never trade at rich multiples",
        "Daily volume alone determines fair value",
      ],
      correct: 1,
      explain:
        "Quality ≠ cheap. Valuation links price to future cash — overpay and expected returns shrink.",
    },
  },
  "l4-volume": {
    tips: [
      "Volume is shares traded in a period — activity, not profits.",
      "Large moves on thin volume often reverse more easily.",
      "High volume does not by itself say direction; it says participation.",
    ],
    quiz: {
      prompt:
        "Price gaps up 8% on the lightest volume in months. The cautious takeaway is:",
      options: [
        "Volume equals company earnings, so the gap is fundamental proof",
        "Participation looks weak — the move may lack broad conviction",
        "Low volume always confirms a permanent breakout",
        "Volume only tracks interest-rate decisions",
      ],
      correct: 1,
      explain:
        "Volume measures participation. Thin-volume spikes are easier to fade than widely traded thrusts.",
    },
  },
  "l4-confirmation": {
    tips: [
      "Breakouts with rising volume usually show broader agreement.",
      "Price alone can lie; ask who is actually trading the move.",
      "Confirmation is about conviction of flows — not a promise of earnings dates.",
    ],
    quiz: {
      prompt:
        "Which breakout is generally more trustworthy?",
      options: [
        "A new high on collapsing volume",
        "A range break accompanied by expanding volume",
        "Any gap that happens before an earnings date",
        "A break that immediately deletes all support history",
      ],
      correct: 1,
      explain:
        "Expanding volume on a break suggests more participants agree. Quiet breakouts fail more often.",
    },
  },
  "l4-momentum": {
    tips: [
      "Momentum: recent relative strength can persist for a stretch.",
      "It mean-reverts without warning — use risk rules, don’t chase blindly.",
      "Momentum is a path dependence idea, not a dividend or valuation shortcut.",
    ],
    quiz: {
      prompt:
        "What is the core risk of a pure momentum approach?",
      options: [
        "It only works on dividend aristocrats",
        "Crowded strength can reverse abruptly after the trend is exhausted",
        "It requires ignoring price history completely",
        "It contractually locks in long-term returns",
      ],
      correct: 1,
      explain:
        "Momentum rides continuation — until it snaps. Position sizing and exits matter because reversals are sudden.",
    },
  },
  "l5-eggs": {
    tips: [
      "Concentrating in one name maximizes idiosyncratic risk.",
      "Diversification spreads that risk; it does not erase market risk.",
      "In crises, correlations can spike — diversification has limits.",
    ],
    quiz: {
      prompt:
        "You hold ten stocks that all crash together in a panic. What did diversification fail to fully cover?",
      options: [
        "Only ticker-symbol uniqueness",
        "Shared market / systemic risk when correlations jump",
        "The need to ever research anything again",
        "Chart reading as a concept",
      ],
      correct: 1,
      explain:
        "Diversification mainly reduces single-name risk. Systemic shocks can still hit many holdings at once.",
    },
  },
  "l5-etfs": {
    tips: [
      "An ETF is a tradable share that usually tracks a basket of holdings.",
      "It simplifies diversification but can still be sector- or factor-concentrated.",
      "Always check holdings weightings — “basket” ≠ automatically balanced.",
    ],
    quiz: {
      prompt:
        "An ETF labeled “tech growth” holds 35% in one mega-cap. What’s the issue?",
      options: [
        "ETFs cannot hold stocks by definition",
        "The wrapper diversifies structure, but concentration risk can remain inside",
        "ETFs are tax forms, not investable shares",
        "ETF shares never track baskets",
      ],
      correct: 1,
      explain:
        "ETFs package holdings into one share — but the basket’s weights still drive risk.",
    },
  },
  "l5-correlation": {
    tips: [
      "High correlation means holdings often move together.",
      "True diversification mixes return drivers that don’t always sync.",
      "Stress periods can push correlations toward 1 temporarily.",
    ],
    quiz: {
      prompt:
        "Adding a second stock that moves almost identically to your first holding mostly fails to:",
      options: [
        "Change the ticker count on your statement",
        "Reduce portfolio volatility from shared factor exposure",
        "Affect anything during calm markets only",
        "Matter because correlation only applies to dividends",
      ],
      correct: 1,
      explain:
        "If they co-move, you mostly duplicated the same bet. Diversification needs imperfect correlation.",
    },
  },
  "l6-position-size": {
    tips: [
      "Position size is the fraction of capital in one idea.",
      "Smaller size caps the damage when your thesis is wrong.",
      "Edge does not justify betting the whole book on one prediction.",
    ],
    quiz: {
      prompt:
        "Two traders share the same entry. Trader A risks 2% of equity; Trader B risks 40%. If both are wrong:",
      options: [
        "A still has higher guaranteed returns",
        "B takes a much larger hit to surviving capital",
        "Size never changes outcome severity",
        "Volume will rise to bail out the larger size",
      ],
      correct: 1,
      explain:
        "Sizing is survival math. Same idea, different risk — the oversized book absorbs far more damage.",
    },
  },
  "l6-risk-reward": {
    tips: [
      "Risk/reward compares what you can lose vs what you can gain.",
      "Tiny upside with large downside is a poor payoff shape.",
      "Good setups usually risk less than they aim to make.",
    ],
    quiz: {
      prompt:
        "Setup risks $4 to make $1 if right. Even with a decent win rate, why is this awkward?",
      options: [
        "Headlines always fix poor payoff math",
        "Asymmetric payoff against you needs an unrealistically high win rate",
        "Risk/reward only applies to logo quality",
        "Friends buying the name improves the math automatically",
      ],
      correct: 1,
      explain:
        "Payoff shape matters. Risking more than you stand to make demands near-perfect accuracy.",
    },
  },
  "l6-drawdowns": {
    tips: [
      "A drawdown is the decline from a recent peak.",
      "Surviving drawdowns is part of every real track record.",
      "Panic selling near lows often crystallizes the loss.",
    ],
    quiz: {
      prompt:
        "A portfolio peaks at $12,000 then falls to $9,000 before recovering to $10,500. The peak-to-trough drawdown was:",
      options: [
        "The $1,500 bounce from the low",
        "The $3,000 drop from peak to trough (−25%)",
        "Only the final distance to a new all-time high",
        "An options expiration event, not a path metric",
      ],
      correct: 1,
      explain:
        "Drawdown measures decline from peak to subsequent trough — here $12k → $9k.",
    },
  },
  "l7-fomo": {
    tips: [
      "FOMO pushes chasing after a move already happened.",
      "Fear also causes early selling of winners or freezing at bottoms.",
      "A written plan beats impulse when prices spike.",
    ],
    quiz: {
      prompt:
        "A stock is already up 35% in two days on social hype. FOMO most often causes traders to:",
      options: [
        "Wait for their pre-defined entry checklist",
        "Pay extended prices late in the move",
        "Automatically improve risk/reward",
        "Convert the position into risk-free bonds",
      ],
      correct: 1,
      explain:
        "FOMO buys strength late — often the worst part of the risk/reward curve.",
    },
  },
  "l7-herd": {
    tips: [
      "Herding is copying the crowd’s positioning.",
      "Crowds can be right in trends and dangerously wrong at extremes.",
      "Notice whether your thesis is independent or just borrowed.",
    ],
    quiz: {
      prompt:
        "When is herd behavior most dangerous?",
      options: [
        "When you independently verify a thesis first",
        "At crowded extremes where everyone already agrees",
        "Only when reading annual reports",
        "Only when placing stop orders",
      ],
      correct: 1,
      explain:
        "Crowds help mid-trend and hurt at extremes — late consensus often marks fragile positioning.",
    },
  },
  "l7-patience": {
    tips: [
      "No rule says you must trade every session.",
      "Waiting for plan-fitting setups is a skill, not inactivity.",
      "Boredom is not a valid signal.",
    ],
    quiz: {
      prompt:
        "Which behavior best matches patient process?",
      options: [
        "Forcing trades to “stay active” every hour",
        "Skipping marginal setups that fail your checklist",
        "Never reviewing charts again",
        "Buying whatever is loudest on social feeds",
      ],
      correct: 1,
      explain:
        "Patience is selective execution — sitting out noise is part of the edge.",
    },
  },
  "l8-headlines": {
    tips: [
      "Headlines optimize for attention; details decide truth.",
      "Ask whether the information is new or recycled narrative.",
      "One dramatic title is not a full thesis.",
    ],
    quiz: {
      prompt:
        "A sensational headline hits before the filing is out. Best response?",
      options: [
        "Trade instantly on the title alone",
        "Verify primary facts and how much was already priced in",
        "Assume all news is permanently irrelevant",
        "Liquidate the entire book on principle",
      ],
      correct: 1,
      explain:
        "Slow down: confirm source, novelty, and positioning before acting.",
    },
  },
  "l8-guidance": {
    tips: [
      "Guidance is management’s forward outlook.",
      "Markets can punish a “beat” if guidance is cut.",
      "Prices embed expectations; surprises move them.",
    ],
    quiz: {
      prompt:
        "Why might shares fall after stronger-than-expected quarterly earnings?",
      options: [
        "Past prints always dominate the tape",
        "Softer guidance can reprice expected future cash downward",
        "Guidance is unrelated to valuation after any beat",
        "Brokerage fees reset overnight after earnings",
      ],
      correct: 1,
      explain:
        "Forward guidance reshapes expectations. A cut can outweigh a historical beat.",
    },
  },
  "l8-catalysts": {
    tips: [
      "A catalyst is an event that can accelerate a larger move.",
      "Earnings, launches, and policy shifts are common catalysts.",
      "Catalysts can be bullish or bearish — they change the story, not guarantee profit.",
    ],
    quiz: {
      prompt:
        "Which statement about catalysts is most accurate?",
      options: [
        "Every catalyst locks in a profitable long",
        "They are events that can reprice risk and speed a move either way",
        "Catalysts are a type of ETF share class",
        "Only dividend dates qualify as catalysts",
      ],
      correct: 1,
      explain:
        "Catalysts change the narrative and can move price up or down — never a guaranteed win.",
    },
  },
  "l9-what-are-options": {
    tips: [
      "Options grant rights under a contract — not automatic share ownership.",
      "They have expiration; many expire worthless.",
      "Education only: options embed leverage and path risk.",
    ],
    quiz: {
      prompt:
        "You buy a call that expires in two weeks. If the stock never reaches a profitable exercise zone by expiration:",
      options: [
        "You still receive free shares forever",
        "The contract can expire worthless and you lose the premium paid",
        "The company must refund the premium from operating cash",
        "Expiration only applies to chart trendlines",
      ],
      correct: 1,
      explain:
        "Options are time-limited. Miss the window and the premium can go to zero.",
    },
  },
  "l9-calls-puts": {
    tips: [
      "Calls generally benefit from rising prices (all else equal).",
      "Puts generally benefit from falling prices (all else equal).",
      "Premium, time, and volatility still decide P&L — direction alone isn’t enough.",
    ],
    quiz: {
      prompt:
        "A trader buys puts ahead of a known binary event. What view are they expressing?",
      options: [
        "Unconditional bullishness with no downside concern",
        "A desire for downside exposure / protection if price weakens",
        "Direct ownership of factories via the put contract",
        "That expiration dates can be ignored safely",
      ],
      correct: 1,
      explain:
        "Long puts express a bearish or hedging view — still subject to premium decay and timing.",
    },
  },
  "l9-premium": {
    tips: [
      "Premium is the market price of the option contract.",
      "Time decay erodes many long-option positions as expiration nears.",
      "You need enough favorable move (and timing) to overcome what you paid.",
    ],
    quiz: {
      prompt:
        "Why can a correctly predicted direction still lose money on a long option?",
      options: [
        "Premium is a government refund, so losses are impossible",
        "Time decay and an insufficient move can leave the option worth less than paid",
        "Premium equals company revenue, so direction always wins",
        "Volume bars refund premium daily",
      ],
      correct: 1,
      explain:
        "You pay premium up front. If the move is too small or too late, decay wins anyway.",
    },
  },
  "l10-rates": {
    tips: [
      "Higher rates raise borrowing costs for firms and consumers.",
      "Growth and long-duration assets often reprice lower when discount rates rise.",
      "Rate shocks transmit beyond banks — into housing, capex, and valuations.",
    ],
    quiz: {
      prompt:
        "Policy rates jump. Which chain of effects is most coherent?",
      options: [
        "Borrowing gets cheaper and long-duration valuations usually expand",
        "Borrowing gets costlier and present values of distant cash flows often compress",
        "Rates become illegal so markets freeze permanently",
        "Only bank tickers can react; other sectors are insulated by law",
      ],
      correct: 1,
      explain:
        "Higher rates → costlier credit and higher discount rates → pressure on long-dated cash-flow valuations.",
    },
  },
  "l10-inflation": {
    tips: [
      "Inflation = rising goods/services prices → each dollar buys less.",
      "Mild inflation is common; high inflation wrecks planning.",
      "Pricing power decides which businesses pass costs through.",
    ],
    quiz: {
      prompt:
        "Persistent inflation most directly implies:",
      options: [
        "Real purchasing power of cash rises automatically",
        "Nominal prices rise and cash’s purchasing power erodes",
        "Equity prices become incapable of falling",
        "Share volume must double every month",
      ],
      correct: 1,
      explain:
        "Inflation is a price-level rise that weakens what idle cash can buy.",
    },
  },
  "l10-sectors": {
    tips: [
      "Sectors group related industries (tech, energy, health, etc.).",
      "Leadership rotates as the economic story changes.",
      "Sector rotation is capital shifting between those narratives.",
    ],
    quiz: {
      prompt:
        "Money leaves high-multiple growth names and piles into energy producers. That is best described as:",
      options: [
        "A change only in option strike listings",
        "Sector rotation — capital shifting between industry groups",
        "Proof that sectors are just random tickers",
        "A volume-bar pattern with no economic story",
      ],
      correct: 1,
      explain:
        "Rotation is flows moving from one sector narrative to another as conditions change.",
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
