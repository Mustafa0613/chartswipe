import { warehouseGet } from "../native/http";
import { fetchIndicators } from "./indicators";
import { parseBars, resampleTo1H, warehouseTf, type Bar, type Tf } from "./ohlcv";

const UNIVERSE = [
  { t: "AAPL", n: "Apple", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "MSFT", n: "Microsoft", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "NVDA", n: "NVIDIA", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "AMZN", n: "Amazon", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "GOOGL", n: "Alphabet", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "JPM", n: "JPMorgan", s: "Financials", cap: "Mega cap", type: "Equity" },
  { t: "XOM", n: "Exxon Mobil", s: "Energy", cap: "Mega cap", type: "Equity" },
  { t: "JNJ", n: "Johnson & Johnson", s: "Health", cap: "Mega cap", type: "Equity" },
  { t: "CAT", n: "Caterpillar", s: "Industrials", cap: "Large cap", type: "Equity" },
  { t: "META", n: "Meta", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "XLE", n: "Energy Select", s: "Energy", cap: "Sector basket", type: "ETF" },
  { t: "XLF", n: "Financial Select", s: "Financials", cap: "Sector basket", type: "ETF" },
];

const SPAN: Record<Tf, number> = { "5m": 14, "1H": 50, "4H": 200, "1D": 480 };

function addDays(iso: string, n: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function windowFor(tf: Tf) {
  const y = 2018 + Math.floor(Math.random() * 6);
  const m = 1 + Math.floor(Math.random() * 10);
  const d = 1 + Math.floor(Math.random() * 27);
  const from = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { from, to: addDays(from, SPAN[tf] || 120) };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

type Engine = {
  emaArr: (cl: number[], p: number) => number[];
  rsiArr: (cl: number[], p: number) => number[];
  macdArr: (cl: number[]) => { hist: number[]; signal: number[] };
  bollArr: (cl: number[]) => { u: number[]; lo: number[] };
  indFor: (id: number) => { ema: boolean; bb: boolean; mom: string };
  insightFor: (trend: string, outcome: string, ind: { ema: boolean; bb: boolean; mom: string }) => string;
  PAYK: number;
};

function chartFromBars(bars: Bar[], meta: (typeof UNIVERSE)[0], seed: number, eng: Engine, tf: Tf) {
  const cl = bars.map((k) => k.c);
  const VIS = 90;
  const FUT = bars.length - VIS;
  const N = bars.length;
  const anchor = bars[VIS - 1].c;
  const ret = ((bars[N - 1].c - anchor) / anchor) * 100;
  const oc = ret >= 0 ? "Long" : "Short";
  const ind = eng.indFor(seed);
  const diff = Math.abs(ret) > 8 ? "Deceptive" : Math.abs(ret) > 5 ? "Hard" : Math.abs(ret) > 2.5 ? "Medium" : "Easy";
  const d0 = new Date(bars[VIS - 1].t);
  const period = isNaN(d0.getTime())
    ? ""
    : d0.getUTCFullYear() + " · Q" + (Math.floor(d0.getUTCMonth() / 3) + 1);
  const trend = ret > 1 ? "up" : ret < -1 ? "down" : "sideways";
  const lined = (trend === "up" && oc === "Long") || (trend === "down" && oc === "Short");
  return {
    id: seed,
    candles: bars.map((b) => ({ o: b.o, h: b.h, l: b.l, c: b.c, v: b.v })),
    anchor,
    ret,
    outcome: oc,
    resolveIdx: VIS + Math.max(0, FUT - 1),
    resolveMove: ((bars[N - 1].c - bars[N - 1].o) / bars[N - 1].o) * 100,
    ema20: eng.emaArr(cl, 20),
    ema50: eng.emaArr(cl, 50),
    rsi: eng.rsiArr(cl, 14),
    macd: eng.macdArr(cl),
    boll: eng.bollArr(cl),
    difficulty: diff,
    payout: Math.round(({ Easy: 1.5, Medium: 1.8, Hard: 2.2, Deceptive: 2.5 }[diff] || 1.8) * eng.PAYK * 100) / 100,
    crowd: 30 + (seed % 42),
    ind,
    insight: eng.insightFor(trend, oc, ind),
    ticker: meta.t,
    name: meta.n,
    sector: meta.s,
    cap: meta.cap,
    type: meta.type,
    period,
    tf: tf + " bars",
    arch: trend === "sideways" ? "Range squeeze" : lined ? "Momentum run" : diff === "Deceptive" || diff === "Hard" ? "Shakeout reversal" : "Trend exhaustion",
    live: true,
  };
}

export async function warehouseChart(cfg: { tf: Tf; horizon: number }, VIS: number, FUT: number, eng: Engine) {
  const need = VIS + FUT;
  const wtf = warehouseTf(cfg.tf);
  const win = windowFor(cfg.tf);
  const pool = UNIVERSE.slice();
  const picks: typeof UNIVERSE = [];
  while (picks.length < 10 && pool.length) {
    picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  const out: Array<ReturnType<typeof chartFromBars> | null> = new Array(10).fill(null);
  const adj = cfg.tf === "1D" ? "split" : "raw";
  const limit = cfg.tf === "1H" ? 2500 : 500;

  for (let i = 0; i < picks.length; i++) {
    const meta = picks[i];
    try {
      const path =
        `/v1/market/ohlcv/${encodeURIComponent(meta.t)}?timeframe=${wtf}` +
        `&start=${win.from}&end=${win.to}&limit=${limit}&adjustment=${adj}`;
      const raw = await warehouseGet(path);
      let bars = parseBars(raw);
      if (cfg.tf === "1H") bars = resampleTo1H(bars);
      if (bars.length < need) throw new Error("short");
      const start = Math.floor(Math.random() * Math.max(1, bars.length - need - 2));
      const slice = bars.slice(start, start + need);
      const chart = chartFromBars(slice, meta, 100 + i * 17, eng, cfg.tf);
      if (cfg.tf !== "1H") {
        const pack = await fetchIndicators(meta.t, wtf, win.from, win.to, slice.length);
        if (pack?.ema20?.length === slice.length) chart.ema20 = pack.ema20;
        if (pack?.ema50?.length === slice.length) chart.ema50 = pack.ema50;
        if (pack?.rsi?.length === slice.length) chart.rsi = pack.rsi;
        if (pack?.macd) chart.macd = pack.macd;
        if (pack?.boll) chart.boll = pack.boll;
      }
      out[i] = chart;
    } catch {
      out[i] = null;
    }
    await sleep(350);
  }
  return out;
}
