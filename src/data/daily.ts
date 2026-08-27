import { prefGet, prefSet } from "../native/prefs";

export type DailyChart = {
  id: string;
  ticker: string;
  name: string;
  type: string;
  sector: string;
  cap: string;
  tf: string;
  horizon: number;
  vis: number;
  period: string;
  t: number[];
  o: number[];
  h: number[];
  l: number[];
  c: number[];
  v: number[];
  indicators: string[];
  ema20?: number[];
  ema50?: number[];
  rsi?: number[];
  bb_u?: number[];
  bb_lo?: number[];
  macd_hist?: number[];
  macd_signal?: number[];
  difficulty: string;
  complexity: number;
  outcome: string;
  ret: number;
};

export type DailyLot = {
  id: string;
  date: string;
  chartIds: string[];
  difficulty?: string;
  complexity?: number;
  sectors?: string[];
  indicators?: string[];
};

export type TapeDay = {
  ok: boolean;
  reason: string;
  date: string;
  lotsTotal: number;
  lotsPlayed: number;
  lotsLeft: number;
};

export type TapeNext = {
  ok: boolean;
  reason: string;
  date?: string;
  lot?: DailyLot;
  charts?: DailyChart[];
};

const GUEST_KEY = "tape.guestId";

export function playerId(email: string, isGuest: boolean, guestUuid: string) {
  if (!isGuest && email) return "acct:" + email.trim().toLowerCase();
  return "guest:" + (guestUuid || "anon");
}

export async function loadGuestId(): Promise<string> {
  const existing = await prefGet(GUEST_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  await prefSet(GUEST_KEY, id);
  return id;
}

export function playedPrefKey(date: string) {
  return "tape.played." + date;
}

export async function playedLocal(date: string): Promise<string[]> {
  if (!date) return [];
  const raw = await prefGet(playedPrefKey(date));
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
}

export async function markPlayedLocal(date: string, lotId: string): Promise<string[]> {
  const ids = await playedLocal(date);
  if (!ids.includes(lotId)) ids.push(lotId);
  await prefSet(playedPrefKey(date), JSON.stringify(ids));
  return ids;
}

function headers(pid: string): HeadersInit {
  return { Accept: "application/json", "X-Tape-Player": pid };
}

export async function fetchTapeDay(pid: string, skip: string[] = []): Promise<TapeDay> {
  const q = skip.length ? "?skip=" + encodeURIComponent(skip.join(",")) : "";
  try {
    const r = await fetch("/tape/day" + q, { headers: headers(pid) });
    const data = (await r.json()) as TapeDay;
    return {
      ok: !!data.ok,
      reason: data.reason || (data.ok ? "ready" : "no_book"),
      date: data.date || "",
      lotsTotal: Number(data.lotsTotal) || 0,
      lotsPlayed: Number(data.lotsPlayed) || 0,
      lotsLeft: Number(data.lotsLeft) || 0,
    };
  } catch {
    return { ok: false, reason: "no_book", date: "", lotsTotal: 0, lotsPlayed: 0, lotsLeft: 0 };
  }
}

export async function fetchTapeNext(pid: string, skip: string[] = []): Promise<TapeNext> {
  const q = skip.length ? "?skip=" + encodeURIComponent(skip.join(",")) : "";
  try {
    const r = await fetch("/tape/next" + q, { headers: headers(pid) });
    return (await r.json()) as TapeNext;
  } catch {
    return { ok: false, reason: "no_book" };
  }
}

export async function postTapePlayed(pid: string, lotId: string): Promise<void> {
  await fetch("/tape/played", {
    method: "POST",
    headers: { ...headers(pid), "Content-Type": "application/json" },
    body: JSON.stringify({ lotId }),
  });
}

type Eng = {
  emaArr: (cl: number[], p: number) => number[];
  rsiArr: (cl: number[], p: number) => number[];
  macdArr: (cl: number[]) => { hist: number[]; signal: number[] };
  bollArr: (cl: number[]) => { u: number[]; lo: number[] };
  insightFor: (trend: string, outcome: string, ind: { ema: boolean; bb: boolean; mom: string }) => string;
  PAYK: number;
};

function isoFromUnix(sec: number) {
  if (!sec) return "";
  return new Date(sec * 1000).toISOString();
}

export function dailyToPk(c: DailyChart, eng: Eng, lotId: string) {
  const n = Math.min(c.c.length, c.o.length, c.h.length, c.l.length, c.v.length);
  const vis = c.vis || 90;
  const candles = [];
  for (let i = 0; i < n; i++) {
    candles.push({
      o: c.o[i],
      h: c.h[i],
      l: c.l[i],
      c: c.c[i],
      v: c.v[i],
      t: isoFromUnix(c.t?.[i] || 0),
    });
  }
  const cl = candles.map((b) => b.c);
  const names = c.indicators || [];
  const ind = {
    ema: names.includes("ema"),
    bb: names.includes("bb"),
    mom: names.includes("macd") ? "macd" : "rsi",
  };
  const ret = c.ret;
  const oc = c.outcome || (ret >= 0 ? "Long" : "Short");
  const diff = c.difficulty || "Medium";
  const trend = ret > 1 ? "up" : ret < -1 ? "down" : "sideways";
  const lined = (trend === "up" && oc === "Long") || (trend === "down" && oc === "Short");
  const numId = Number(String(c.id).split("-").pop()) || 0;
  const ema20 = c.ema20?.length === n ? c.ema20 : eng.emaArr(cl, 20);
  const ema50 = c.ema50?.length === n ? c.ema50 : eng.emaArr(cl, 50);
  const rsi = c.rsi?.length === n ? c.rsi : eng.rsiArr(cl, 14);
  const macd =
    c.macd_hist?.length === n && c.macd_signal?.length === n
      ? { hist: c.macd_hist, signal: c.macd_signal }
      : eng.macdArr(cl);
  const boll =
    c.bb_u?.length === n && c.bb_lo?.length === n ? { u: c.bb_u, lo: c.bb_lo } : eng.bollArr(cl);
  return {
    id: numId,
    lotId,
    chartId: c.id,
    candles,
    anchor: candles[vis - 1]?.c ?? candles[0]?.c,
    ret,
    outcome: oc,
    resolveIdx: vis + Math.max(0, (c.horizon || 3) - 1),
    resolveMove:
      candles.length && candles[n - 1].o
        ? ((candles[n - 1].c - candles[n - 1].o) / candles[n - 1].o) * 100
        : 0,
    ema20,
    ema50,
    rsi,
    macd,
    boll,
    difficulty: diff,
    payout: Math.round(({ Easy: 1.5, Medium: 1.8, Hard: 2.2, Deceptive: 2.5 }[diff] || 1.8) * eng.PAYK * 100) / 100,
    crowd: 30 + (numId % 42),
    ind,
    insight: eng.insightFor(trend, oc, ind),
    ticker: c.ticker,
    name: c.name,
    sector: c.sector,
    cap: c.cap,
    type: c.type,
    period: c.period || "",
    tf: (c.tf || "1H") + " bars",
    arch:
      trend === "sideways"
        ? "Range squeeze"
        : lined
          ? "Momentum run"
          : diff === "Deceptive" || diff === "Hard"
            ? "Shakeout reversal"
            : "Trend exhaustion",
    live: true,
  };
}
