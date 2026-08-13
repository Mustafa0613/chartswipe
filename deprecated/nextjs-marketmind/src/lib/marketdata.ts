import type { Timeframe } from "@/lib/market";
import type { Bar } from "@/lib/market";

export type CandleResolution =
  | "30"
  | "60"
  | "4H"
  | "D"
  | "W";

export function resolutionForTimeframe(tf: Timeframe): CandleResolution {
  switch (tf) {
    case "30m":
      return "30";
    case "1h":
      return "60";
    case "4h":
      return "4H";
    case "1D":
      return "D";
    case "1W":
      return "W";
  }
}

/** Yahoo chart interval for the same logical timeframe. */
export function yahooIntervalForTimeframe(
  tf: Timeframe,
): "30m" | "60m" | "1h" | "1d" | "1wk" {
  switch (tf) {
    case "30m":
      return "30m";
    case "1h":
      return "60m";
    case "4h":
      return "1h";
    case "1D":
      return "1d";
    case "1W":
      return "1wk";
  }
}

export interface RawCandleResponse {
  s: "ok" | "no_data" | "error";
  t?: number[];
  o?: number[];
  h?: number[];
  l?: number[];
  c?: number[];
  v?: number[];
  errmsg?: string;
  source?: "marketdata" | "yahoo";
}

export function barsFromCandleArrays(raw: RawCandleResponse): Bar[] {
  if (raw.s !== "ok" || !raw.t?.length) return [];
  const { t, o, h, l, c, v } = raw;
  const n = t.length;
  const bars: Bar[] = [];
  for (let i = 0; i < n; i++) {
    const open = o?.[i];
    const high = h?.[i];
    const low = l?.[i];
    const close = c?.[i];
    if (
      open == null ||
      high == null ||
      low == null ||
      close == null ||
      !Number.isFinite(open) ||
      !Number.isFinite(high) ||
      !Number.isFinite(low) ||
      !Number.isFinite(close)
    ) {
      continue;
    }
    const ms = t[i] * 1000;
    const d = new Date(ms);
    bars.push({
      t: ms,
      date: d.toISOString().slice(0, 10),
      open,
      high,
      low,
      close,
      volume: v?.[i] ?? 0,
    });
  }
  return bars;
}

/** Calendar padding so we cover enough trading sessions. */
export function lookbackCalendarDays(tf: Timeframe, barCount: number): number {
  switch (tf) {
    case "30m":
      return Math.ceil(barCount / 13) + 10;
    case "1h":
      return Math.ceil(barCount / 7) + 10;
    case "4h":
      return Math.ceil(barCount / 2) + 14;
    case "1D":
      return Math.ceil(barCount * 1.7) + 14;
    case "1W":
      return Math.ceil(barCount * 9) + 30;
  }
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
