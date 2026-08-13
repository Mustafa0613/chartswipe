import type { Candle } from "./candles";
import { bollinger, ema, macd, rsi, sma, vwap } from "./candles";
import { NEUTRAL_BAND_PERCENT } from "./constants";
import {
  addDays,
  barsFromCandleArrays,
  lookbackCalendarDays,
  resolutionForTimeframe,
} from "./marketdata";

/** Chart timeframes a challenge can be replayed at. */
export type Timeframe = "30m" | "1h" | "4h" | "1D" | "1W";

export type IndicatorId =
  | "ema"
  | "sma"
  | "vwap"
  | "bollinger"
  | "support-resistance"
  | "rsi"
  | "macd"
  | "atr"
  | "volume";

export interface Bar extends Candle {
  /** Epoch ms for the bar open. */
  t: number;
}

export interface IndicatorPeriods {
  emaFast: number;
  emaSlow: number;
  sma: number;
  rsi: number;
  bollinger: number;
  atr: number;
}

export interface TimeframeMeta {
  id: Timeframe;
  /** Human label, e.g. "30 Minutes". */
  label: string;
  /** Compact label for badges, e.g. "30m". */
  short: string;
  /** Bars visible before the decision point. */
  history: number;
  /** Hidden future bar range [min, max]. */
  future: [number, number];
  /** Bars per trading day (weekly/daily use fractional pacing). */
  barsPerYear: number;
  /** Annualised volatility used to scale per-bar noise. */
  annualVol: number;
  periods: IndicatorPeriods;
}

/*
 * Bar counts are deliberately small (~36 history + ~10 hidden). On a phone the
 * plot is only ~390px wide, so more bars than this render as hairlines.
 * Indicator periods are sized to fit inside that history.
 */
export const TIMEFRAMES: Record<Timeframe, TimeframeMeta> = {
  "30m": {
    id: "30m",
    label: "30 Minutes",
    short: "30m",
    history: 36,
    future: [8, 11],
    barsPerYear: 252 * 13,
    annualVol: 0.36,
    periods: { emaFast: 7, emaSlow: 18, sma: 20, rsi: 14, bollinger: 20, atr: 14 },
  },
  "1h": {
    id: "1h",
    label: "1 Hour",
    short: "1H",
    history: 36,
    future: [8, 11],
    barsPerYear: 252 * 7,
    annualVol: 0.36,
    periods: { emaFast: 7, emaSlow: 18, sma: 20, rsi: 14, bollinger: 20, atr: 14 },
  },
  "4h": {
    id: "4h",
    label: "4 Hours",
    short: "4H",
    history: 36,
    future: [8, 11],
    barsPerYear: 252 * 2,
    annualVol: 0.38,
    periods: { emaFast: 8, emaSlow: 20, sma: 20, rsi: 14, bollinger: 20, atr: 14 },
  },
  "1D": {
    id: "1D",
    label: "1 Day",
    short: "1D",
    history: 36,
    future: [8, 11],
    barsPerYear: 252,
    annualVol: 0.34,
    periods: { emaFast: 9, emaSlow: 21, sma: 20, rsi: 14, bollinger: 20, atr: 14 },
  },
  "1W": {
    id: "1W",
    label: "1 Week",
    short: "1W",
    history: 36,
    future: [8, 11],
    barsPerYear: 52,
    annualVol: 0.3,
    periods: { emaFast: 8, emaSlow: 20, sma: 20, rsi: 14, bollinger: 20, atr: 14 },
  },
};

export const TIMEFRAME_IDS: Timeframe[] = ["30m", "1h", "4h", "1D", "1W"];

export const INDICATOR_LABEL: Record<IndicatorId, string> = {
  ema: "EMA",
  sma: "SMA",
  vwap: "VWAP",
  bollinger: "Bollinger",
  "support-resistance": "S/R",
  rsi: "RSI",
  macd: "MACD",
  atr: "ATR",
  volume: "Volume",
};

/** Indicators drawn in their own pane below price. */
export const PANEL_INDICATORS: IndicatorId[] = ["rsi", "macd", "atr"];

export function isPanelIndicator(id: IndicatorId): boolean {
  return PANEL_INDICATORS.includes(id);
}

/* ------------------------------------------------------------------ *
 * Deterministic randomness
 * ------------------------------------------------------------------ */

export function rngFromSeed(seed: string): () => number {
  let a = 0;
  for (let i = 0; i < seed.length; i++) {
    a = (a + seed.charCodeAt(i) * (i + 1)) >>> 0;
  }
  a = a || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal via Box–Muller. */
function gauss(rand: () => number): number {
  const u = Math.max(1e-9, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function pick<T>(items: T[], rand: () => number): T {
  return items[Math.floor(rand() * items.length) % items.length];
}

/* ------------------------------------------------------------------ *
 * Timeframe + indicator selection
 * ------------------------------------------------------------------ */

export function pickTimeframe(seed: string): Timeframe {
  return pick(TIMEFRAME_IDS, rngFromSeed(`${seed}:tf`));
}

/**
 * TAPE-V3 rule: every round gets one overlay, one momentum pane, and volume.
 * Overlay = EMA / SMA / Bollinger / S-R (/ VWAP intraday).
 * Momentum = RSI or MACD.
 */
export function pickIndicators(seed: string, timeframe: Timeframe): IndicatorId[] {
  const rand = rngFromSeed(`${seed}:ind`);
  const intraday = timeframe === "30m" || timeframe === "1h" || timeframe === "4h";

  const overlays: IndicatorId[] = [
    "ema",
    "sma",
    "bollinger",
    "support-resistance",
    ...(intraday ? (["vwap"] as IndicatorId[]) : []),
  ];
  const momentum: IndicatorId[] = ["rsi", "macd"];

  return [pick(overlays, rand), pick(momentum, rand), "volume"];
}

/* ------------------------------------------------------------------ *
 * Market-hours timestamps
 * ------------------------------------------------------------------ */

/** Intraday bar open times (minutes from midnight) per timeframe. */
const SESSION_SLOTS: Partial<Record<Timeframe, number[]>> = {
  "30m": [570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930],
  "1h": [570, 630, 690, 750, 810, 870, 930],
  "4h": [570, 750],
};

function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

function prevWeekday(d: Date): Date {
  const out = new Date(d);
  do {
    out.setDate(out.getDate() - 1);
  } while (isWeekend(out));
  return out;
}

/**
 * Timestamps for `count` bars ending on the decision date, walking backwards
 * through real trading sessions (no weekends, no overnight gaps intraday).
 */
function buildTimestamps(endDate: Date, count: number, tf: Timeframe): number[] {
  const out: number[] = [];
  const slots = SESSION_SLOTS[tf];

  if (slots) {
    let day = new Date(endDate);
    if (isWeekend(day)) day = prevWeekday(day);
    let slotIndex = slots.length - 1;
    while (out.length < count) {
      const d = new Date(day);
      d.setHours(0, slots[slotIndex], 0, 0);
      out.push(d.getTime());
      slotIndex -= 1;
      if (slotIndex < 0) {
        slotIndex = slots.length - 1;
        day = prevWeekday(day);
      }
    }
    return out.reverse();
  }

  if (tf === "1W") {
    const d = new Date(endDate);
    d.setHours(16, 0, 0, 0);
    // Anchor weekly bars to Mondays
    while (d.getDay() !== 1) d.setDate(d.getDate() - 1);
    for (let i = 0; i < count; i++) {
      out.push(d.getTime());
      d.setDate(d.getDate() - 7);
    }
    return out.reverse();
  }

  let d = new Date(endDate);
  d.setHours(16, 0, 0, 0);
  if (isWeekend(d)) d = prevWeekday(d);
  for (let i = 0; i < count; i++) {
    out.push(d.getTime());
    d = prevWeekday(d);
  }
  return out.reverse();
}

/** Continue a timestamp series forward for `count` more bars. */
function extendTimestamps(lastMs: number, count: number, tf: Timeframe): number[] {
  const out: number[] = [];
  const slots = SESSION_SLOTS[tf];

  if (slots) {
    const last = new Date(lastMs);
    const lastMinutes = last.getHours() * 60 + last.getMinutes();
    let slotIndex = slots.findIndex((m) => m === lastMinutes);
    if (slotIndex < 0) slotIndex = slots.length - 1;
    let day = new Date(last);
    for (let i = 0; i < count; i++) {
      slotIndex += 1;
      if (slotIndex >= slots.length) {
        slotIndex = 0;
        do {
          day.setDate(day.getDate() + 1);
        } while (isWeekend(day));
      }
      const d = new Date(day);
      d.setHours(0, slots[slotIndex], 0, 0);
      out.push(d.getTime());
    }
    return out;
  }

  const d = new Date(lastMs);
  for (let i = 0; i < count; i++) {
    if (tf === "1W") {
      d.setDate(d.getDate() + 7);
    } else {
      do {
        d.setDate(d.getDate() + 1);
      } while (isWeekend(d));
    }
    out.push(d.getTime());
  }
  return out;
}

/* ------------------------------------------------------------------ *
 * Price path
 * ------------------------------------------------------------------ */

/** Interpolate sparse anchor prices into `count` values (Catmull-Rom style). */
function spineFromAnchors(anchors: number[], count: number): number[] {
  if (anchors.length === 0) return Array(count).fill(100);
  if (anchors.length === 1) return Array(count).fill(anchors[0]);

  const out: number[] = [];
  const segs = anchors.length - 1;
  for (let i = 0; i < count; i++) {
    const u = (i / Math.max(1, count - 1)) * segs;
    const s = Math.min(segs - 1, Math.floor(u));
    const f = u - s;
    const p0 = anchors[Math.max(0, s - 1)];
    const p1 = anchors[s];
    const p2 = anchors[s + 1];
    const p3 = anchors[Math.min(segs, s + 2)];
    // Catmull-Rom keeps the authored shape smooth instead of kinked
    const v =
      0.5 *
      (2 * p1 +
        (-p0 + p2) * f +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f +
        (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
    out.push(Math.max(0.05, v));
  }
  return out;
}

/** Intraday volume smile: heavy at the open and into the close. */
function sessionVolumeShape(t: number, tf: Timeframe): number {
  const slots = SESSION_SLOTS[tf];
  if (!slots) return 1;
  const d = new Date(t);
  const minutes = d.getHours() * 60 + d.getMinutes();
  const idx = Math.max(0, slots.indexOf(minutes));
  const pos = idx / Math.max(1, slots.length - 1);
  return 0.75 + 1.15 * Math.pow(2 * Math.abs(pos - 0.5), 1.7);
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * Build one OHLC bar around a target close, with wick shapes drawn from the
 * bar's own range rather than a flat percentage.
 */
function makeBar(
  t: number,
  open: number,
  close: number,
  sigma: number,
  rand: () => number,
  volBase: number,
  volShape: number,
): Bar {
  const body = Math.abs(close - open);
  const scale = Math.max(close * sigma * 0.9, body * 0.35, close * 0.0006);
  const upWick = Math.abs(gauss(rand)) * scale * 0.62;
  const downWick = Math.abs(gauss(rand)) * scale * 0.62;
  const high = Math.max(open, close) + upWick;
  const low = Math.max(0.01, Math.min(open, close) - downWick);

  const range = Math.max(1e-6, (high - low) / Math.max(close, 0.01));
  const volume = Math.round(
    volBase * volShape * (0.55 + 1.9 * (range / Math.max(sigma, 1e-4)) * 0.35),
  );

  return {
    t,
    date: new Date(t).toISOString(),
    open: round2(open),
    high: round2(high),
    low: round2(low),
    close: round2(close),
    volume: Math.max(1000, volume),
  };
}

/**
 * Walk a mean-reverting noise process around an anchor spine so the path keeps
 * the authored narrative while showing believable bar-to-bar structure.
 */
function walkPath(args: {
  spine: number[];
  startPrice: number;
  endPrice: number;
  sigma: number;
  timestamps: number[];
  tf: Timeframe;
  rand: () => number;
  volBase: number;
}): Bar[] {
  const { spine, endPrice, sigma, timestamps, tf, rand, volBase } = args;
  const n = timestamps.length;
  const bars: Bar[] = [];

  // Ornstein-Uhlenbeck deviation from the spine (in log space)
  const phi = 0.86;
  let dev = 0;
  const closes: number[] = [];
  for (let i = 0; i < n; i++) {
    dev = dev * phi + gauss(rand) * sigma;
    // Occasional shock bar keeps the tape from looking uniform
    if (rand() < 0.035) dev += gauss(rand) * sigma * 2.4;
    closes.push(spine[i] * Math.exp(dev));
  }

  // Ramp a correction so the final bar lands exactly on the target price
  const drift = endPrice / Math.max(1e-6, closes[n - 1]);
  for (let i = 0; i < n; i++) {
    const w = Math.pow(i / Math.max(1, n - 1), 2.2);
    closes[i] = Math.max(0.05, closes[i] * (1 + (drift - 1) * w));
  }

  let prevClose = args.startPrice;
  for (let i = 0; i < n; i++) {
    const gapNoise = i === 0 ? 0 : gauss(rand) * sigma * 0.22;
    const open = Math.max(0.05, prevClose * (1 + gapNoise));
    const close = closes[i];
    bars.push(
      makeBar(
        timestamps[i],
        open,
        close,
        sigma,
        rand,
        volBase,
        sessionVolumeShape(timestamps[i], tf),
      ),
    );
    prevClose = close;
  }
  return bars;
}

/* ------------------------------------------------------------------ *
 * Public series API
 * ------------------------------------------------------------------ */

export interface MarketSeries {
  timeframe: Timeframe;
  meta: TimeframeMeta;
  indicators: IndicatorId[];
  /** Visible history (~36 bars). */
  before: Bar[];
  /** Hidden future revealed after the prediction. */
  after: Bar[];
  /** Real (or authored) % move across the hidden window. */
  actualMovePercent: number;
  correctDirection: "up" | "down" | "neutral";
  /** Close of the last visible bar (decision price). */
  priceAtMoment: number;
  /** Where the OHLC came from. */
  dataSource: "marketdata" | "yahoo" | "synthetic";
}

export interface SeriesSource {
  id: string;
  ticker?: string;
  historicalDate: string;
  priceAtMoment: number;
  actualMovePercent: number;
  correctDirection?: "up" | "down" | "neutral";
  chartBefore: { date: string; price: number }[];
  chartAfter: { date: string; price: number }[];
}

/** Delisted / renamed tickers → Yahoo/MarketData symbols. */
const TICKER_ALIASES: Record<string, string> = {
  LEH: "LEHMQ",
  FB: "META",
};

export function resolveMarketTicker(ticker: string): string {
  const t = ticker.trim().toUpperCase();
  return TICKER_ALIASES[t] || t;
}

const seriesCache = new Map<string, MarketSeries>();
const SERIES_VERSION = "v3-tape";

function outcomeFromMove(movePercent: number): {
  actualMovePercent: number;
  correctDirection: "up" | "down" | "neutral";
} {
  const actualMovePercent = Math.round(movePercent * 100) / 100;
  if (Math.abs(actualMovePercent) < NEUTRAL_BAND_PERCENT) {
    return { actualMovePercent, correctDirection: "neutral" };
  }
  return {
    actualMovePercent,
    correctDirection: actualMovePercent >= 0 ? "up" : "down",
  };
}

export function buildMarketSeries(
  source: SeriesSource,
  seed: string,
  timeframe?: Timeframe,
): MarketSeries {
  const tf = timeframe ?? pickTimeframe(seed);
  const meta = TIMEFRAMES[tf];
  const indicators = pickIndicators(seed, tf);
  const rand = rngFromSeed(`${seed}:${tf}:path`);

  const endDate = new Date(`${source.historicalDate}T16:00:00`);
  const validEnd = Number.isFinite(endDate.getTime())
    ? endDate
    : new Date("2020-01-02T16:00:00");

  const historyCount = meta.history;
  const [fMin, fMax] = meta.future;
  const futureCount = fMin + Math.floor(rand() * (fMax - fMin + 1));

  const beforeTs = buildTimestamps(validEnd, historyCount, tf);
  const afterTs = extendTimestamps(beforeTs[beforeTs.length - 1], futureCount, tf);

  const sigma = meta.annualVol / Math.sqrt(meta.barsPerYear);
  const endPrice = source.priceAtMoment;

  // History spine: authored anchors, normalised to end at the decision price
  const anchors = source.chartBefore.map((p) => p.price);
  const rawSpine = spineFromAnchors(
    anchors.length ? anchors : [endPrice * 0.85, endPrice],
    historyCount,
  );
  const spineScale = endPrice / rawSpine[rawSpine.length - 1];
  const spine = rawSpine.map((v) => v * spineScale);

  const volBase = 700_000 + rand() * 2_400_000;

  const before = walkPath({
    spine,
    startPrice: spine[0],
    endPrice,
    sigma,
    timestamps: beforeTs,
    tf,
    rand,
    volBase,
  });

  // Future spine: authored outcome path, normalised to the true final move
  const target = endPrice * (1 + source.actualMovePercent / 100);
  const afterAnchors = source.chartAfter.map((p) => p.price);
  const rawAfter = spineFromAnchors(
    [endPrice, ...(afterAnchors.length ? afterAnchors : [target])],
    futureCount,
  );
  const afterScale = target / rawAfter[rawAfter.length - 1];
  const afterSpine = rawAfter.map((v) => v * afterScale);

  const after = walkPath({
    spine: afterSpine,
    startPrice: before[before.length - 1].close,
    endPrice: target,
    sigma: sigma * 1.15,
    timestamps: afterTs,
    tf,
    rand,
    volBase: volBase * 1.2,
  });

  return {
    timeframe: tf,
    meta,
    indicators,
    before,
    after,
    ...outcomeFromMove(source.actualMovePercent),
    priceAtMoment: before[before.length - 1]?.close ?? endPrice,
    dataSource: "synthetic",
  };
}

export function getMarketSeries(
  source: SeriesSource,
  seed?: string,
): MarketSeries {
  const key = `${SERIES_VERSION}:synth:${seed ?? source.id}`;
  const hit = seriesCache.get(key);
  if (hit) return hit;
  const built = buildMarketSeries(source, seed ?? source.id);
  seriesCache.set(key, built);
  return built;
}

/**
 * Load real OHLC for a scenario via /api/market/candles (MarketData → Yahoo).
 * Falls back to the authored synthetic path if the providers miss.
 */
export async function loadMarketSeries(
  source: SeriesSource,
  seed?: string,
): Promise<MarketSeries> {
  const resolvedSeed = seed ?? source.id;
  const tf = pickTimeframe(resolvedSeed);
  const cacheKey = `${SERIES_VERSION}:live:${source.ticker ?? source.id}:${source.historicalDate}:${tf}:${resolvedSeed}`;
  const hit = seriesCache.get(cacheKey);
  if (hit) return hit;

  const ticker = source.ticker ? resolveMarketTicker(source.ticker) : null;
  if (!ticker) {
    const synth = getMarketSeries(source, resolvedSeed);
    seriesCache.set(cacheKey, synth);
    return synth;
  }

  const meta = TIMEFRAMES[tf];
  const historyCount = meta.history;
  const [fMin, fMax] = meta.future;
  const rand = rngFromSeed(`${resolvedSeed}:${tf}:future`);
  const futureCount = fMin + Math.floor(rand() * (fMax - fMin + 1));

  const decision = source.historicalDate;
  const from = addDays(decision, -lookbackCalendarDays(tf, historyCount + 8));
  const to = addDays(decision, lookbackCalendarDays(tf, futureCount + 8));
  const resolution = resolutionForTimeframe(tf);

  try {
    const qs = new URLSearchParams({
      symbol: ticker,
      resolution,
      from,
      to,
    });
    const res = await fetch(`/api/market/candles?${qs.toString()}`, {
      cache: "force-cache",
    });
    const raw = (await res.json()) as import("./marketdata").RawCandleResponse;

    if (raw.s === "ok" && raw.t?.length) {
      const all = barsFromCandleArrays(raw);
      if (all.length >= historyCount + Math.max(3, fMin)) {
        const decisionMs = new Date(`${decision}T20:00:00Z`).getTime();
        // Last bar on or before the decision date becomes the cut
        let cut = -1;
        for (let i = all.length - 1; i >= 0; i--) {
          if (all[i].t <= decisionMs) {
            cut = i;
            break;
          }
        }
        if (cut < historyCount - 1) cut = Math.min(all.length - fMin - 1, all.length - 1);
        if (cut < 8) cut = Math.min(historyCount - 1, all.length - fMin - 1);

        const before = all.slice(Math.max(0, cut - historyCount + 1), cut + 1);
        const after = all.slice(cut + 1, cut + 1 + futureCount);

        if (before.length >= 12 && after.length >= 3) {
          const start = before[before.length - 1].close;
          const end = after[after.length - 1].close;
          const move = ((end - start) / start) * 100;
          const built: MarketSeries = {
            timeframe: tf,
            meta,
            indicators: pickIndicators(resolvedSeed, tf),
            before,
            after,
            ...outcomeFromMove(move),
            priceAtMoment: start,
            dataSource: raw.source === "marketdata" ? "marketdata" : "yahoo",
          };
          seriesCache.set(cacheKey, built);
          return built;
        }
      }
    }
  } catch {
    /* fall through to synthetic */
  }

  const synth = getMarketSeries(source, resolvedSeed);
  seriesCache.set(cacheKey, synth);
  return synth;
}

export function clearSeriesCache() {
  seriesCache.clear();
}

/* ------------------------------------------------------------------ *
 * Axis formatting
 * ------------------------------------------------------------------ */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Short axis tick label appropriate to the timeframe. */
export function formatAxisTick(t: number, tf: Timeframe, detailed = false): string {
  const d = new Date(t);
  if (tf === "30m" || tf === "1h") {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    if (detailed) return `${d.getDate()} ${MONTHS[d.getMonth()]} ${hh}:${mm}`;
    return `${hh}:${mm}`;
  }
  if (tf === "4h") {
    const hh = String(d.getHours()).padStart(2, "0");
    return detailed
      ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${hh}:00`
      : `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }
  if (tf === "1D") {
    return detailed
      ? `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
      : `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }
  return detailed
    ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
    : `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}

export function formatFullMoment(t: number, tf: Timeframe): string {
  const d = new Date(t);
  const base = `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  if (tf === "30m" || tf === "1h" || tf === "4h") {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${base} · ${hh}:${mm}`;
  }
  return base;
}

/* ------------------------------------------------------------------ *
 * Post-round reading (kept to 1–3 short lines)
 * ------------------------------------------------------------------ */

/** Swing pivots for support/resistance overlays. */
export function swingLevels(bars: Bar[]): { support: number; resistance: number } {
  const look = bars.slice(-Math.min(bars.length, 90));
  const highs: number[] = [];
  const lows: number[] = [];
  const w = 3;
  for (let i = w; i < look.length - w; i++) {
    const seg = look.slice(i - w, i + w + 1);
    if (look[i].high >= Math.max(...seg.map((c) => c.high))) highs.push(look[i].high);
    if (look[i].low <= Math.min(...seg.map((c) => c.low))) lows.push(look[i].low);
  }
  const last = look[look.length - 1].close;
  const above = highs.filter((h) => h > last).sort((a, b) => a - b);
  const below = lows.filter((l) => l < last).sort((a, b) => b - a);
  return {
    resistance: above[0] ?? Math.max(...look.map((c) => c.high)),
    support: below[0] ?? Math.min(...look.map((c) => c.low)),
  };
}

export interface TapeRead {
  trend: "up" | "down" | "sideways";
  /** One short sentence describing structure. */
  structure: string;
  /** One short sentence describing participation. */
  participation: string;
}

export function readTape(bars: Bar[], periods: IndicatorPeriods): TapeRead {
  const closes = bars.map((c) => c.close);
  const fast = ema(closes, periods.emaFast);
  const slow = ema(closes, periods.emaSlow);
  const last = closes[closes.length - 1];
  const f = fast[fast.length - 1];
  const s = slow[slow.length - 1];

  const lookback = Math.min(40, bars.length);
  const window = bars.slice(-lookback);
  const change = (last - window[0].close) / window[0].close;

  let trend: TapeRead["trend"] = "sideways";
  if (f != null && s != null) {
    if (f > s && change > 0.01) trend = "up";
    else if (f < s && change < -0.01) trend = "down";
  }

  const highs = window.map((c) => c.high);
  const peak = Math.max(...highs);
  const nearHigh = last > peak * 0.985;

  const structure =
    trend === "up"
      ? nearHigh
        ? "Higher lows carried price right up into the range highs."
        : "The uptrend was intact but stalling below the recent peak."
      : trend === "down"
        ? "Lower highs kept stacking — sellers controlled every bounce."
        : "Price coiled sideways, with neither side taking the range.";

  const vols = bars.map((c) => c.volume);
  const avg = vols.reduce((a, b) => a + b, 0) / vols.length;
  const recent = vols.slice(-8).reduce((a, b) => a + b, 0) / Math.min(8, vols.length);
  const participation =
    recent > avg * 1.2
      ? "Volume was expanding into the move, which usually means real participation."
      : recent < avg * 0.8
        ? "Volume was drying up, so the move lacked conviction behind it."
        : "Volume sat near average — no strong tell either way.";

  return { trend, structure, participation };
}

/** Short "what mattered" lines for the reveal (max 3). */
export function explainOutcome(args: {
  series: MarketSeries;
  correct: boolean;
  movePercent: number;
}): string[] {
  const { series, movePercent } = args;
  const read = readTape(series.before, series.meta.periods);
  const dir = movePercent >= 0 ? "rallied" : "sold off";
  const lines = [
    read.structure,
    read.participation,
    `Price ${dir} ${Math.abs(movePercent).toFixed(1)}% over the next ${series.after.length} ${series.meta.short} bars.`,
  ];
  return lines.slice(0, 3);
}

/** Coaching prompts for the indicators on screen — never spoils direction. */
export function buildIndicatorCoachTips(series: MarketSeries): string[] {
  const bars = series.before;
  const closes = bars.map((c) => c.close);
  const last = closes[closes.length - 1];
  const p = series.meta.periods;
  const tips: string[] = [];

  for (const id of series.indicators) {
    if (id === "rsi") {
      const v = rsi(closes, p.rsi).at(-1);
      if (v != null) {
        tips.push(
          v >= 70
            ? "RSI is stretched. Does strength mean continuation, or exhaustion?"
            : v <= 30
              ? "RSI is deeply oversold. Is selling drying up, or accelerating?"
              : `RSI sits near ${Math.round(v)} — read the price structure first.`,
        );
      }
    }
    if (id === "ema") {
      const fast = ema(closes, p.emaFast).at(-1);
      const slow = ema(closes, p.emaSlow).at(-1);
      if (fast != null && slow != null) {
        tips.push(
          fast > slow
            ? "The fast EMA is above the slow one. Are pullbacks holding that line?"
            : "The fast EMA is below the slow one. Watch whether rallies get sold.",
        );
      }
    }
    if (id === "sma") {
      const line = sma(closes, Math.min(p.sma, closes.length)).at(-1);
      if (line != null) {
        tips.push(
          last > line
            ? "Price is above its long average — the bigger trend still leans up."
            : "Price is under its long average — the bigger trend is still heavy.",
        );
      }
    }
    if (id === "vwap") {
      const v = vwap(bars).at(-1);
      if (v != null) {
        tips.push(
          last > v
            ? "Buyers are above VWAP. That line often acts as intraday support."
            : "Price is under VWAP. Sellers have the session average on their side.",
        );
      }
    }
    if (id === "macd") {
      const h = macd(closes).hist.at(-1);
      if (h != null) {
        tips.push(
          h > 0
            ? "MACD momentum is positive — but check if the bars are shrinking."
            : "MACD momentum is negative — look for bars that stop expanding.",
        );
      }
    }
    if (id === "bollinger") {
      const b = bollinger(closes, p.bollinger);
      const upper = b.upper.at(-1);
      const lower = b.lower.at(-1);
      if (upper != null && lower != null) {
        tips.push(
          "Bands show the volatility envelope. A tag of the edge is stretch, not a signal.",
        );
      }
    }
    if (id === "support-resistance") {
      const { support, resistance } = swingLevels(bars);
      tips.push(
        Math.abs(last - resistance) < Math.abs(last - support)
          ? "Price is pressing recent resistance. Do buyers have the volume to clear it?"
          : "Price is leaning on recent support. Watch how it reacts if tested again.",
      );
    }
    if (id === "atr") {
      tips.push(
        "ATR shows the typical swing size. Wider range means you should size conviction carefully.",
      );
    }
    if (id === "volume") {
      const vols = bars.map((c) => c.volume);
      const avg = vols.reduce((a, b) => a + b, 0) / vols.length;
      const recent = vols.slice(-5).reduce((a, b) => a + b, 0) / 5;
      tips.push(
        recent > avg * 1.2
          ? "Volume is expanding. Participation usually decides whether moves stick."
          : "Volume is fading. Thin tape makes breakouts less trustworthy.",
      );
    }
  }

  if (!tips.length) {
    tips.push(
      "Start with structure: higher highs and higher lows, or the opposite?",
    );
  }
  tips.push(
    `You're on the ${series.meta.label.toLowerCase()} chart — the next ${series.after.length} bars decide it.`,
  );
  return tips.slice(0, 4);
}

/** Trailing SMA slope helper used by the chart's price scale animation. */
export function trailingSlope(bars: Bar[], period: number): number {
  const closes = bars.map((c) => c.close);
  const line = sma(closes, Math.min(period, closes.length));
  const a = line[line.length - 1];
  const b = line[Math.max(0, line.length - 6)];
  if (a == null || b == null) return 0;
  return (a - b) / Math.max(b, 1e-6);
}
