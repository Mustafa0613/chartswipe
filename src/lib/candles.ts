export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i + 1 < period) {
      out.push(null);
      continue;
    }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += values[j];
    out.push(sum / period);
  }
  return out;
}

export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  const k = 2 / (period + 1);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i + 1 < period) {
      out.push(null);
      if (i + 1 === period - 1) {
        let sum = 0;
        for (let j = 0; j < period; j++) sum += values[j];
        prev = sum / period;
      }
      continue;
    }
    if (prev == null) {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += values[j];
      prev = sum / period;
    } else {
      prev = values[i] * k + prev * (1 - k);
    }
    out.push(prev);
  }
  return out;
}

export function rsi(closes: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = Array(closes.length).fill(null);
  if (closes.length <= period) return out;

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) avgGain += d;
    else avgLoss -= d;
  }
  avgGain /= period;
  avgLoss /= period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    const gain = d > 0 ? d : 0;
    const loss = d < 0 ? -d : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export function macd(closes: number[]) {
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const line: (number | null)[] = closes.map((_, i) =>
    ema12[i] != null && ema26[i] != null ? ema12[i]! - ema26[i]! : null,
  );
  const valid = line.map((v) => v ?? 0);
  const signal = ema(valid, 9).map((v, i) => (line[i] == null ? null : v));
  const hist = line.map((v, i) =>
    v != null && signal[i] != null ? v - signal[i]! : null,
  );
  return { line, signal, hist };
}

export function bollinger(closes: number[], period = 20, mult = 2) {
  const mid = sma(closes, period);
  const upper: (number | null)[] = [];
  const lower: (number | null)[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (mid[i] == null) {
      upper.push(null);
      lower.push(null);
      continue;
    }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const d = closes[j] - mid[i]!;
      sum += d * d;
    }
    const sd = Math.sqrt(sum / period);
    upper.push(mid[i]! + mult * sd);
    lower.push(mid[i]! - mult * sd);
  }
  return { mid, upper, lower };
}

/** Session-anchored VWAP — resets each trading day when bars carry a date. */
export function vwap(candles: Candle[]): (number | null)[] {
  let cumPV = 0;
  let cumV = 0;
  let day = "";
  return candles.map((c) => {
    const stamp = c.date.slice(0, 10);
    if (stamp !== day) {
      day = stamp;
      cumPV = 0;
      cumV = 0;
    }
    const typical = (c.high + c.low + c.close) / 3;
    cumPV += typical * c.volume;
    cumV += c.volume;
    return cumV === 0 ? null : cumPV / cumV;
  });
}

export function atr(candles: Candle[], period = 14): (number | null)[] {
  const trs: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (i === 0) {
      trs.push(c.high - c.low);
      continue;
    }
    const prev = candles[i - 1].close;
    trs.push(
      Math.max(c.high - c.low, Math.abs(c.high - prev), Math.abs(c.low - prev)),
    );
  }
  return sma(trs, period);
}

export type MarketSnapshot = {
  trend: "Bullish" | "Bearish" | "Sideways";
  volatility: "Low" | "Medium" | "High";
  averageVolume: "Low" | "Medium" | "High";
  marketCondition: "Trending" | "Choppy" | "Quiet";
};

export function summarizeMarket(candles: Candle[]): MarketSnapshot {
  if (candles.length < 3) {
    return {
      trend: "Sideways",
      volatility: "Medium",
      averageVolume: "Medium",
      marketCondition: "Quiet",
    };
  }
  const closes = candles.map((c) => c.close);
  const first = closes[0];
  const last = closes[closes.length - 1];
  const change = (last - first) / first;
  const ma = sma(closes, Math.min(20, closes.length));
  const lastMa = ma[ma.length - 1];

  let trend: MarketSnapshot["trend"] = "Sideways";
  if (change > 0.04 && (lastMa == null || last >= lastMa)) trend = "Bullish";
  else if (change < -0.04 && (lastMa == null || last <= lastMa)) trend = "Bearish";

  const rets: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    rets.push(Math.abs(closes[i] - closes[i - 1]) / closes[i - 1]);
  }
  const avgRet = rets.reduce((a, b) => a + b, 0) / rets.length;
  const volatility: MarketSnapshot["volatility"] =
    avgRet > 0.035 ? "High" : avgRet > 0.018 ? "Medium" : "Low";

  const vols = candles.map((c) => c.volume);
  const avgVol = vols.reduce((a, b) => a + b, 0) / vols.length;
  const recentVol =
    vols.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, vols.length);
  const averageVolume: MarketSnapshot["averageVolume"] =
    recentVol > avgVol * 1.25
      ? "High"
      : recentVol < avgVol * 0.8
        ? "Low"
        : "Medium";

  let marketCondition: MarketSnapshot["marketCondition"] = "Quiet";
  if (Math.abs(change) > 0.06 && volatility !== "Low") marketCondition = "Trending";
  else if (volatility === "High") marketCondition = "Choppy";

  return { trend, volatility, averageVolume, marketCondition };
}
