import { warehouseGet } from "../native/http";
import { parseBars, resampleTo1H, warehouseTf, type Bar, type Tf } from "./ohlcv";

export type IndPack = {
  ema20: number[];
  ema50: number[];
  rsi: number[];
  macd: { hist: number[]; signal: number[] };
  boll: { u: number[]; lo: number[] };
};

function numSeries(raw: unknown, n: number): number[] | null {
  const body = raw as { values?: Array<Record<string, unknown>> };
  if (!body.values || !body.values.length) return null;
  const vals = body.values.map((row) => {
    const v = row.value ?? row.v ?? row.ema_20 ?? row.rsi_14 ?? Object.values(row).find((x) => typeof x === "number");
    return typeof v === "number" ? v : null;
  });
  if (vals.every((x) => x == null)) return null;
  const out: number[] = [];
  let last = 0;
  for (let i = 0; i < n; i++) {
    const v = vals[Math.min(i, vals.length - 1)];
    last = v == null ? last : v;
    out.push(last);
  }
  return out;
}

function computeAligned(raw: unknown, keys: string[], n: number): Record<string, number[]> | null {
  const body = raw as { data?: unknown; series?: unknown; bars?: unknown };
  // compute endpoint shape varies; accept { data: [{ timestamp, ema_20, ...}] } or { indicators: { ema_20: [] } }
  const ind = (body as { indicators?: Record<string, unknown> }).indicators;
  if (ind && typeof ind === "object") {
    const out: Record<string, number[]> = {};
    for (const k of keys) {
      const arr = ind[k];
      if (Array.isArray(arr)) out[k] = arr.map(Number).slice(-n);
    }
    return Object.keys(out).length ? out : null;
  }
  const rows = (body as { data?: Array<Record<string, unknown>> }).data;
  if (Array.isArray(rows) && rows.length) {
    const out: Record<string, number[]> = {};
    for (const k of keys) {
      out[k] = rows.map((r) => Number(r[k])).slice(-n);
    }
    return out;
  }
  return null;
}

export async function fetchIndicators(
  symbol: string,
  tf: ReturnType<typeof warehouseTf>,
  start: string,
  end: string,
  n: number,
): Promise<Partial<IndPack> | null> {
  const keys = ["ema_20", "ema_50", "rsi_14", "macd", "bbands"];
  try {
    const q = `/v1/indicators/${encodeURIComponent(symbol)}/compute?indicators=${keys.join(",")}&timeframe=${tf}&limit=${Math.min(5000, Math.max(n + 40, 120))}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
    const raw = await warehouseGet(q);
    const aligned = computeAligned(raw, keys, n);
    if (!aligned) return null;
    const ema20 = aligned.ema_20;
    const ema50 = aligned.ema_50;
    const rsi = aligned.rsi_14;
    const macd = aligned.macd;
    const bb = aligned.bbands;
    const pack: Partial<IndPack> = {};
    if (ema20?.length) pack.ema20 = ema20;
    if (ema50?.length) pack.ema50 = ema50;
    if (rsi?.length) pack.rsi = rsi;
    if (macd?.length) pack.macd = { hist: macd, signal: macd };
    if (bb?.length) pack.boll = { u: bb, lo: bb };
    return pack;
  } catch {
    return null;
  }
}

export { parseBars, resampleTo1H, warehouseTf };
export type { Bar, Tf };
