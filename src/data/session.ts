import { warehouseGet } from "../native/http";
import { fetchIndicators } from "./indicators";
import { parseBars, resampleTo1H, resampleTo5m, warehouseTf, type Bar, type Tf } from "./ohlcv";

const UNIVERSE = [
  { t: "AAPL", n: "Apple", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "MSFT", n: "Microsoft", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "NVDA", n: "NVIDIA", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "AMZN", n: "Amazon", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "GOOGL", n: "Alphabet", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "META", n: "Meta", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "TSLA", n: "Tesla", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "AMD", n: "AMD", s: "Technology", cap: "Large cap", type: "Equity" },
  { t: "NFLX", n: "Netflix", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "AVGO", n: "Broadcom", s: "Technology", cap: "Mega cap", type: "Equity" },
  { t: "JPM", n: "JPMorgan", s: "Financials", cap: "Mega cap", type: "Equity" },
  { t: "V", n: "Visa", s: "Financials", cap: "Mega cap", type: "Equity" },
  { t: "XOM", n: "Exxon Mobil", s: "Energy", cap: "Mega cap", type: "Equity" },
  { t: "JNJ", n: "Johnson & Johnson", s: "Health", cap: "Mega cap", type: "Equity" },
  { t: "UNH", n: "UnitedHealth", s: "Health", cap: "Mega cap", type: "Equity" },
  { t: "CAT", n: "Caterpillar", s: "Industrials", cap: "Large cap", type: "Equity" },
  { t: "HD", n: "Home Depot", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "WMT", n: "Walmart", s: "Consumer", cap: "Mega cap", type: "Equity" },
  { t: "SPY", n: "S&P 500", s: "Financials", cap: "Sector basket", type: "ETF" },
  { t: "QQQ", n: "Nasdaq 100", s: "Technology", cap: "Sector basket", type: "ETF" },
  { t: "XLE", n: "Energy Select", s: "Energy", cap: "Sector basket", type: "ETF" },
  { t: "XLF", n: "Financial Select", s: "Financials", cap: "Sector basket", type: "ETF" },
];

const SPAN: Record<Tf, number> = { "5m": 14, "1H": 50, "4H": 200, "1D": 480 };

function addDays(iso: string, n: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatRange(fromIso: string, toIso: string) {
  const a = new Date(fromIso);
  const b = new Date(toIso);
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return "";
  const sameDay = a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);
  const sameMonth = a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
  const sameYear = a.getUTCFullYear() === b.getUTCFullYear();
  if (sameDay) return MONTHS[a.getUTCMonth()] + " " + a.getUTCDate() + ", " + a.getUTCFullYear();
  if (sameMonth) {
    return MONTHS[a.getUTCMonth()] + " " + a.getUTCDate() + "–" + b.getUTCDate() + ", " + a.getUTCFullYear();
  }
  if (sameYear) {
    return MONTHS[a.getUTCMonth()] + " " + a.getUTCDate() + " – " + MONTHS[b.getUTCMonth()] + " " + b.getUTCDate() + ", " + a.getUTCFullYear();
  }
  return MONTHS[a.getUTCMonth()] + " " + a.getUTCDate() + ", " + a.getUTCFullYear() + " – " + MONTHS[b.getUTCMonth()] + " " + b.getUTCDate() + ", " + b.getUTCFullYear();
}

function hash32(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function dayKey(d = new Date()) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export function mixSeed(...parts: Array<string | number>) {
  return hash32(parts.join("|"));
}

function rngFrom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s;
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
  };
}

function windowFor(tf: Tf, rng: () => number) {
  const span = SPAN[tf] || 120;
  const minFrom = Date.UTC(2023, 0, 1);
  const maxFrom = Date.now() - span * 86400000;
  const fromMs = minFrom + rng() * Math.max(0, maxFrom - minFrom);
  const from = new Date(fromMs).toISOString().slice(0, 10);
  return { from, to: addDays(from, span) };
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
  const t0 = bars[0]?.t || bars[VIS - 1]?.t || "";
  const t1 = bars[N - 1]?.t || "";
  const period = t0 && t1 ? formatRange(t0, t1) : "";
  const trend = ret > 1 ? "up" : ret < -1 ? "down" : "sideways";
  const lined = (trend === "up" && oc === "Long") || (trend === "down" && oc === "Short");
  return {
    id: seed,
    candles: bars.map((b) => ({ o: b.o, h: b.h, l: b.l, c: b.c, v: b.v, t: b.t })),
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

export async function warehouseChart(cfg: { tf: Tf; horizon: number }, VIS: number, FUT: number, eng: Engine, seed = mixSeed(dayKey(), Date.now())) {
  const need = VIS + FUT;
  const wtf = warehouseTf(cfg.tf);
  const rng = rngFrom(seed);
  const pool = UNIVERSE.slice();
  const picks: typeof UNIVERSE = [];
  while (picks.length < 10 && pool.length) {
    picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  const out: Array<ReturnType<typeof chartFromBars> | null> = new Array(10).fill(null);
  const adj = cfg.tf === "1D" ? "split" : "raw";
  const limit = wtf === "1m" ? 10000 : 500;

  for (let i = 0; i < picks.length; i++) {
    const meta = picks[i];
    const win = windowFor(cfg.tf, rng);
    try {
      const path =
        `/v1/market/ohlcv/${encodeURIComponent(meta.t)}?timeframe=${wtf}` +
        `&start=${win.from}&end=${win.to}&limit=${limit}&adjustment=${adj}`;
      const raw = await warehouseGet(path);
      let bars = parseBars(raw);
      if (cfg.tf === "1H") bars = resampleTo1H(bars);
      if (cfg.tf === "5m") bars = resampleTo5m(bars);
      if (bars.length < need) throw new Error("short");
      const start = Math.floor(rng() * Math.max(1, bars.length - need - 2));
      const slice = bars.slice(start, start + need);
      const chart = chartFromBars(slice, meta, (seed + i * 9973) % 10000, eng, cfg.tf);
      if (wtf !== "1m") {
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
