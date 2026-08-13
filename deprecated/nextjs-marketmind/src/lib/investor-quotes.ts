export type InvestorQuote = {
  text: string;
  author: string;
};

/** Short, lesson-friendly lines from well-known investors and traders. */
export const INVESTOR_QUOTES: InvestorQuote[] = [
  {
    text: "Price is what you pay. Value is what you get.",
    author: "Warren Buffett",
  },
  {
    text: "Be fearful when others are greedy, and greedy when others are fearful.",
    author: "Warren Buffett",
  },
  {
    text: "The stock market is a device for transferring money from the impatient to the patient.",
    author: "Warren Buffett",
  },
  {
    text: "Risk comes from not knowing what you're doing.",
    author: "Warren Buffett",
  },
  {
    text: "Our favorite holding period is forever.",
    author: "Warren Buffett",
  },
  {
    text: "The investor's chief problem — and even his worst enemy — is likely to be himself.",
    author: "Benjamin Graham",
  },
  {
    text: "In the short run, the market is a voting machine, but in the long run it is a weighing machine.",
    author: "Benjamin Graham",
  },
  {
    text: "Buy when most people are fearful, and sell when they are greedy — but only with a margin of safety.",
    author: "Benjamin Graham",
  },
  {
    text: "The intelligent investor is a realist who sells to optimists and buys from pessimists.",
    author: "Benjamin Graham",
  },
  {
    text: "People calculate too much and think too little.",
    author: "Charlie Munger",
  },
  {
    text: "The big money is not in the buying and selling, but in the waiting.",
    author: "Charlie Munger",
  },
  {
    text: "A lot of success in life and business comes from knowing what you want to avoid.",
    author: "Charlie Munger",
  },
  {
    text: "Know what you own, and know why you own it.",
    author: "Peter Lynch",
  },
  {
    text: "The person that turns over the most rocks wins the game.",
    author: "Peter Lynch",
  },
  {
    text: "Go for a business that any idiot can run — because sooner or later, any idiot probably is going to run it.",
    author: "Peter Lynch",
  },
  {
    text: "The four most dangerous words in investing are: 'This time it's different.'",
    author: "Sir John Templeton",
  },
  {
    text: "Bull markets are born on pessimism, grow on skepticism, mature on optimism, and die on euphoria.",
    author: "Sir John Templeton",
  },
  {
    text: "Wide diversification is only required when investors do not understand what they are doing.",
    author: "Warren Buffett",
  },
  {
    text: "It's not whether you're right or wrong that's important, but how much money you make when you're right and how much you lose when you're wrong.",
    author: "George Soros",
  },
  {
    text: "Markets can remain irrational longer than you can remain solvent.",
    author: "John Maynard Keynes",
  },
  {
    text: "The goal of a successful trader is to make the best trades. Money is secondary.",
    author: "Alexander Elder",
  },
  {
    text: "Amateurs think about how much money they can make. Professionals think about how much money they could lose.",
    author: "Jack Schwager",
  },
  {
    text: "Do not seek to follow in the footsteps of the wise. Seek what they sought.",
    author: "Philip Fisher",
  },
  {
    text: "The time of maximum pessimism is the best time to buy, and the time of maximum optimism is the best time to sell.",
    author: "Sir John Templeton",
  },
];

export function pickInvestorQuote(seed?: number): InvestorQuote {
  const list = INVESTOR_QUOTES;
  if (list.length === 0) {
    return { text: "Patience pays.", author: "Anonymous" };
  }
  const i =
    seed == null
      ? Math.floor(Math.random() * list.length)
      : Math.abs(seed) % list.length;
  return list[i];
}

/** Two distinct quotes for open + complete moments. */
export function pickLessonQuotes(seed: string): {
  opening: InvestorQuote;
  closing: InvestorQuote;
} {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const a = pickInvestorQuote(h);
  const b = pickInvestorQuote(h + 17);
  if (a.text === b.text && INVESTOR_QUOTES.length > 1) {
    return { opening: a, closing: pickInvestorQuote(h + 41) };
  }
  return { opening: a, closing: b };
}
