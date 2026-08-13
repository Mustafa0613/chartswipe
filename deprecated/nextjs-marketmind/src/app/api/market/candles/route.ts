import { NextRequest, NextResponse } from "next/server";
import {
  barsFromCandleArrays,
  type RawCandleResponse,
  yahooIntervalForTimeframe,
} from "@/lib/marketdata";
import type { Timeframe } from "@/lib/market";

export const runtime = "nodejs";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ s: "error", errmsg: message }, { status });
}

async function fetchMarketDataCandles(args: {
  symbol: string;
  resolution: string;
  from: string;
  to: string;
  token: string;
}): Promise<RawCandleResponse> {
  const url = new URL(
    `https://api.marketdata.app/v1/stocks/candles/${args.resolution}/${encodeURIComponent(args.symbol)}/`,
  );
  url.searchParams.set("from", args.from);
  url.searchParams.set("to", args.to);
  url.searchParams.set("adjustsplits", "true");
  url.searchParams.set("adjustdividends", "true");

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${args.token}`,
      Accept: "application/json",
    },
    // Candles are historical — cache briefly on the edge/runtime
    next: { revalidate: 3600 },
  });

  const body = (await res.json()) as RawCandleResponse;
  if (body.s === "ok") {
    return { ...body, source: "marketdata" };
  }
  return {
    s: "error",
    errmsg: body.errmsg || `MarketData HTTP ${res.status}`,
    source: "marketdata",
  };
}

function resolutionToTimeframe(resolution: string): Timeframe {
  switch (resolution) {
    case "30":
      return "30m";
    case "60":
    case "H":
    case "1H":
      return "1h";
    case "4H":
      return "4h";
    case "W":
    case "1W":
      return "1W";
    default:
      return "1D";
  }
}

async function fetchYahooCandles(args: {
  symbol: string;
  resolution: string;
  from: string;
  to: string;
}): Promise<RawCandleResponse> {
  const tf = resolutionToTimeframe(args.resolution);
  let interval = yahooIntervalForTimeframe(tf);
  // Yahoo has no native 4h — use 1h and we keep them as-is (denser is fine)
  if (args.resolution === "4H") interval = "1h";

  const period1 = Math.floor(new Date(`${args.from}T00:00:00Z`).getTime() / 1000);
  const period2 = Math.floor(new Date(`${args.to}T23:59:59Z`).getTime() / 1000);
  if (!Number.isFinite(period1) || !Number.isFinite(period2) || period2 <= period1) {
    return { s: "error", errmsg: "Invalid date range", source: "yahoo" };
  }

  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(args.symbol)}` +
    `?period1=${period1}&period2=${period2}&interval=${interval}` +
    `&includePrePost=false&events=div%2Csplits`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 MarketMind/1.0",
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    return {
      s: "error",
      errmsg: `Yahoo HTTP ${res.status}`,
      source: "yahoo",
    };
  }

  const payload = (await res.json()) as {
    chart?: {
      result?: Array<{
        timestamp?: number[];
        indicators?: {
          quote?: Array<{
            open?: (number | null)[];
            high?: (number | null)[];
            low?: (number | null)[];
            close?: (number | null)[];
            volume?: (number | null)[];
          }>;
        };
      }>;
      error?: { description?: string } | null;
    };
  };

  const result = payload.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  const ts = result?.timestamp;
  if (!result || !quote || !ts?.length) {
    return {
      s: "no_data",
      errmsg: payload.chart?.error?.description || "No Yahoo candles",
      source: "yahoo",
    };
  }

  // For 4H requests built from 1h bars, downsample 4:1
  if (args.resolution === "4H") {
    const t: number[] = [];
    const o: number[] = [];
    const h: number[] = [];
    const l: number[] = [];
    const c: number[] = [];
    const v: number[] = [];
    for (let i = 0; i + 3 < ts.length; i += 4) {
      const opens = [0, 1, 2, 3].map((k) => quote.open?.[i + k]);
      const highs = [0, 1, 2, 3].map((k) => quote.high?.[i + k]);
      const lows = [0, 1, 2, 3].map((k) => quote.low?.[i + k]);
      const closes = [0, 1, 2, 3].map((k) => quote.close?.[i + k]);
      const vols = [0, 1, 2, 3].map((k) => quote.volume?.[i + k] ?? 0);
      if (opens.some((x) => x == null) || closes.some((x) => x == null)) continue;
      t.push(ts[i]);
      o.push(opens[0] as number);
      h.push(Math.max(...(highs as number[])));
      l.push(Math.min(...(lows as number[])));
      c.push(closes[3] as number);
      v.push(vols.reduce((a: number, b) => a + (b || 0), 0));
    }
    return { s: "ok", t, o, h, l, c, v, source: "yahoo" };
  }

  return {
    s: "ok",
    t: ts,
    o: (quote.open ?? []).map((x) => x ?? NaN),
    h: (quote.high ?? []).map((x) => x ?? NaN),
    l: (quote.low ?? []).map((x) => x ?? NaN),
    c: (quote.close ?? []).map((x) => x ?? NaN),
    v: (quote.volume ?? []).map((x) => x ?? 0),
    source: "yahoo",
  };
}

/**
 * GET /api/market/candles?symbol=AAPL&resolution=D&from=2018-01-01&to=2018-12-31
 *
 * Tries MarketData.app (AlgoBrute mdc_ token) first, then Yahoo Finance so
 * charts stay real even when the token is missing/invalid.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const symbol = (searchParams.get("symbol") || "").trim().toUpperCase();
  const resolution = (searchParams.get("resolution") || "D").trim();
  const from = (searchParams.get("from") || "").trim();
  const to = (searchParams.get("to") || "").trim();

  if (!symbol || !from || !to) {
    return jsonError("symbol, from, and to are required");
  }

  const token =
    process.env.MARKETDATA_TOKEN?.trim() ||
    process.env.ALGOBRUTE_API_KEY?.trim() ||
    "";

  let primary: RawCandleResponse | null = null;
  if (token) {
    try {
      primary = await fetchMarketDataCandles({
        symbol,
        resolution,
        from,
        to,
        token,
      });
    } catch (err) {
      primary = {
        s: "error",
        errmsg: err instanceof Error ? err.message : "MarketData fetch failed",
        source: "marketdata",
      };
    }
  }

  if (primary?.s === "ok" && (primary.t?.length ?? 0) > 0) {
    return NextResponse.json(primary);
  }

  try {
    const yahoo = await fetchYahooCandles({ symbol, resolution, from, to });
    if (yahoo.s === "ok") {
      return NextResponse.json({
        ...yahoo,
        // Surface why we fell back when a token was present but failed
        fallbackFrom: primary?.errmsg || (token ? undefined : "no_token"),
      });
    }
    return NextResponse.json(
      {
        s: "error",
        errmsg:
          yahoo.errmsg ||
          primary?.errmsg ||
          "No candle data from MarketData or Yahoo",
      },
      { status: 502 },
    );
  } catch (err) {
    return NextResponse.json(
      {
        s: "error",
        errmsg:
          err instanceof Error
            ? err.message
            : primary?.errmsg || "Candle providers failed",
      },
      { status: 502 },
    );
  }
}

/** Helper used by server-side loaders in the same process. */
export async function loadCandlesServer(args: {
  symbol: string;
  resolution: string;
  from: string;
  to: string;
}): Promise<{ bars: ReturnType<typeof barsFromCandleArrays>; source?: string; error?: string }> {
  const url = new URL("http://localhost/api/market/candles");
  // Call providers directly to avoid self-HTTP in server components
  const token =
    process.env.MARKETDATA_TOKEN?.trim() ||
    process.env.ALGOBRUTE_API_KEY?.trim() ||
    "";

  if (token) {
    try {
      const md = await fetchMarketDataCandles({
        symbol: args.symbol,
        resolution: args.resolution,
        from: args.from,
        to: args.to,
        token,
      });
      if (md.s === "ok") {
        return { bars: barsFromCandleArrays(md), source: "marketdata" };
      }
    } catch {
      /* fall through */
    }
  }

  try {
    const yahoo = await fetchYahooCandles({
      symbol: args.symbol,
      resolution: args.resolution,
      from: args.from,
      to: args.to,
    });
    if (yahoo.s === "ok") {
      return { bars: barsFromCandleArrays(yahoo), source: "yahoo" };
    }
    return { bars: [], error: yahoo.errmsg || "no_data" };
  } catch (err) {
    return {
      bars: [],
      error: err instanceof Error ? err.message : "fetch_failed",
    };
  }
}
