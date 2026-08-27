"""Sample 1000 stratified playable charts into Redis before the cash open (weekends too)."""
from __future__ import annotations

import json
import math
import os
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from tape_redis import connect  # noqa: E402

UPSTREAM = "https://market-data-api-6e3hfjmgpq-uc.a.run.app"
TTL = 48 * 3600
VIS = 90
HORIZON = 3
NEED = VIS + HORIZON
SLEEP_MS = int(os.environ.get("TAPE_SLEEP_MS", "350"))
N_CHARTS = int(os.environ.get("TAPE_SAMPLE_N", "1000"))
N_LOTS = max(1, N_CHARTS // 10)

# ~80% equity / 20% ETF; sectors even; cap ~50% mega / 30% large / 20% mid or basket
MIX = {
    "type": {"Equity": 0.80, "ETF": 0.20},
    "sector": {
        "Technology": 1 / 6,
        "Health": 1 / 6,
        "Energy": 1 / 6,
        "Financials": 1 / 6,
        "Industrials": 1 / 6,
        "Consumer": 1 / 6,
    },
    "cap": {"Mega cap": 0.50, "Large cap": 0.30, "rest": 0.20},
    "tf": {"1H": 0.85, "4H": 0.10, "1D": 0.05},
}

SPAN = {"5m": 14, "1H": 50, "4H": 200, "1D": 480}

UNIVERSE = [
    {"t": "AAPL", "n": "Apple", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "MSFT", "n": "Microsoft", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "NVDA", "n": "NVIDIA", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "GOOGL", "n": "Alphabet", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "META", "n": "Meta", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "AVGO", "n": "Broadcom", "s": "Technology", "cap": "Mega cap", "type": "Equity"},
    {"t": "AMD", "n": "AMD", "s": "Technology", "cap": "Large cap", "type": "Equity"},
    {"t": "AMZN", "n": "Amazon", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "TSLA", "n": "Tesla", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "NFLX", "n": "Netflix", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "HD", "n": "Home Depot", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "WMT", "n": "Walmart", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "COST", "n": "Costco", "s": "Consumer", "cap": "Mega cap", "type": "Equity"},
    {"t": "NKE", "n": "Nike", "s": "Consumer", "cap": "Large cap", "type": "Equity"},
    {"t": "SBUX", "n": "Starbucks", "s": "Consumer", "cap": "Large cap", "type": "Equity"},
    {"t": "F", "n": "Ford", "s": "Consumer", "cap": "Mid cap", "type": "Equity"},
    {"t": "JPM", "n": "JPMorgan", "s": "Financials", "cap": "Mega cap", "type": "Equity"},
    {"t": "V", "n": "Visa", "s": "Financials", "cap": "Mega cap", "type": "Equity"},
    {"t": "BAC", "n": "Bank of America", "s": "Financials", "cap": "Mega cap", "type": "Equity"},
    {"t": "WFC", "n": "Wells Fargo", "s": "Financials", "cap": "Mega cap", "type": "Equity"},
    {"t": "GS", "n": "Goldman Sachs", "s": "Financials", "cap": "Large cap", "type": "Equity"},
    {"t": "SCHW", "n": "Charles Schwab", "s": "Financials", "cap": "Large cap", "type": "Equity"},
    {"t": "XOM", "n": "Exxon Mobil", "s": "Energy", "cap": "Mega cap", "type": "Equity"},
    {"t": "CVX", "n": "Chevron", "s": "Energy", "cap": "Mega cap", "type": "Equity"},
    {"t": "COP", "n": "ConocoPhillips", "s": "Energy", "cap": "Large cap", "type": "Equity"},
    {"t": "SLB", "n": "Schlumberger", "s": "Energy", "cap": "Large cap", "type": "Equity"},
    {"t": "OXY", "n": "Occidental", "s": "Energy", "cap": "Large cap", "type": "Equity"},
    {"t": "JNJ", "n": "Johnson & Johnson", "s": "Health", "cap": "Mega cap", "type": "Equity"},
    {"t": "UNH", "n": "UnitedHealth", "s": "Health", "cap": "Mega cap", "type": "Equity"},
    {"t": "LLY", "n": "Eli Lilly", "s": "Health", "cap": "Mega cap", "type": "Equity"},
    {"t": "PFE", "n": "Pfizer", "s": "Health", "cap": "Large cap", "type": "Equity"},
    {"t": "ABBV", "n": "AbbVie", "s": "Health", "cap": "Mega cap", "type": "Equity"},
    {"t": "MRK", "n": "Merck", "s": "Health", "cap": "Mega cap", "type": "Equity"},
    {"t": "CAT", "n": "Caterpillar", "s": "Industrials", "cap": "Large cap", "type": "Equity"},
    {"t": "HON", "n": "Honeywell", "s": "Industrials", "cap": "Mega cap", "type": "Equity"},
    {"t": "GE", "n": "GE Aerospace", "s": "Industrials", "cap": "Mega cap", "type": "Equity"},
    {"t": "BA", "n": "Boeing", "s": "Industrials", "cap": "Large cap", "type": "Equity"},
    {"t": "UNP", "n": "Union Pacific", "s": "Industrials", "cap": "Large cap", "type": "Equity"},
    {"t": "DE", "n": "Deere", "s": "Industrials", "cap": "Large cap", "type": "Equity"},
    {"t": "QQQ", "n": "Nasdaq 100", "s": "Technology", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLK", "n": "Tech Select", "s": "Technology", "cap": "Sector basket", "type": "ETF"},
    {"t": "SMH", "n": "Semis", "s": "Technology", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLY", "n": "Consumer Disc.", "s": "Consumer", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLP", "n": "Consumer Staples", "s": "Consumer", "cap": "Sector basket", "type": "ETF"},
    {"t": "SPY", "n": "S&P 500", "s": "Financials", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLF", "n": "Financial Select", "s": "Financials", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLE", "n": "Energy Select", "s": "Energy", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLV", "n": "Health Select", "s": "Health", "cap": "Sector basket", "type": "ETF"},
    {"t": "XLI", "n": "Industrial Select", "s": "Industrials", "cap": "Sector basket", "type": "ETF"},
    {"t": "IYT", "n": "Transports", "s": "Industrials", "cap": "Sector basket", "type": "ETF"},
]

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def load_env() -> dict[str, str]:
    out: dict[str, str] = {}
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def ny_today() -> str:
    try:
        from zoneinfo import ZoneInfo

        return datetime.now(ZoneInfo("America/New_York")).date().isoformat()
    except Exception:
        return datetime.now().date().isoformat()


def warehouse_tf(tf: str) -> str:
    if tf == "4H":
        return "4h"
    if tf == "1D":
        return "daily"
    return "1m"


def add_days(iso: str, n: int) -> str:
    d = datetime.strptime(iso, "%Y-%m-%d") + timedelta(days=n)
    return d.strftime("%Y-%m-%d")


def window_for(tf: str, rng: random.Random) -> tuple[str, str]:
    span = SPAN.get(tf, 120)
    min_from = datetime(2023, 1, 1, tzinfo=timezone.utc)
    max_from = datetime.now(timezone.utc) - timedelta(days=span)
    span_s = max(0.0, (max_from - min_from).total_seconds())
    from_dt = min_from + timedelta(seconds=rng.random() * span_s)
    start = from_dt.date().isoformat()
    return start, add_days(start, span)


def parse_iso(ts: str) -> datetime | None:
    raw = (ts or "").strip()
    if not raw:
        return None
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    try:
        d = datetime.fromisoformat(raw)
    except ValueError:
        return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d


def to_unix(ts: str) -> int:
    d = parse_iso(ts)
    if not d:
        return 0
    return int(d.timestamp())


def bucket_start(iso: str, minutes: int) -> str:
    d = parse_iso(iso)
    if not d:
        return iso
    ms = minutes * 60
    epoch = int(d.timestamp())
    snapped = epoch - (epoch % ms)
    return datetime.fromtimestamp(snapped, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def resample(bars: list[dict], minutes: int) -> list[dict]:
    buckets: dict[str, list[dict]] = {}
    order: list[str] = []
    for b in bars:
        k = bucket_start(b["t"], minutes)
        if k not in buckets:
            buckets[k] = []
            order.append(k)
        buckets[k].append(b)
    out = []
    for k in order:
        sl = buckets[k]
        out.append(
            {
                "t": k,
                "o": sl[0]["o"],
                "h": max(x["h"] for x in sl),
                "l": min(x["l"] for x in sl),
                "c": sl[-1]["c"],
                "v": sum(x["v"] for x in sl),
            }
        )
    return out


def parse_bars(raw: dict) -> list[dict]:
    out = []
    for b in raw.get("bars") or []:
        try:
            o, h, l, c = float(b["open"]), float(b["high"]), float(b["low"]), float(b["close"])
        except (KeyError, TypeError, ValueError):
            continue
        if not all(math.isfinite(x) for x in (o, h, l, c)):
            continue
        out.append({"o": o, "h": h, "l": l, "c": c, "v": float(b.get("volume") or 0), "t": str(b.get("timestamp") or "")})
    return out


def ema_arr(cl: list[float], p: int) -> list[float]:
    k = 2 / (p + 1)
    e = cl[0]
    out = []
    for x in cl:
        e = x * k + e * (1 - k)
        out.append(e)
    return out


def rsi_arr(cl: list[float], p: int = 14) -> list[float]:
    o = [50.0] * len(cl)
    if len(cl) <= p:
        return o
    g = l = 0.0
    for i in range(1, p + 1):
        d = cl[i] - cl[i - 1]
        if d >= 0:
            g += d
        else:
            l -= d
    g /= p
    l /= p
    o[p] = 100.0 if l == 0 else 100 - 100 / (1 + g / l)
    for i in range(p + 1, len(cl)):
        d = cl[i] - cl[i - 1]
        g = (g * (p - 1) + (d if d > 0 else 0)) / p
        l = (l * (p - 1) + (-d if d < 0 else 0)) / p
        o[i] = 100.0 if l == 0 else 100 - 100 / (1 + g / l)
    return o


def macd_arr(cl: list[float]) -> tuple[list[float], list[float]]:
    a, b = ema_arr(cl, 12), ema_arr(cl, 26)
    m = [a[i] - b[i] for i in range(len(cl))]
    sig = ema_arr(m, 9)
    hist = [m[i] - sig[i] for i in range(len(cl))]
    return hist, sig


def boll_arr(cl: list[float]) -> tuple[list[float], list[float]]:
    u, lo = [], []
    for i in range(len(cl)):
        sl = cl[max(0, i - 19) : i + 1]
        av = sum(sl) / len(sl)
        va = sum((x - av) ** 2 for x in sl) / len(sl)
        sd = math.sqrt(va)
        u.append(av + 2 * sd)
        lo.append(av - 2 * sd)
    return u, lo


def ind_for(n: int) -> dict:
    ov = [{"ema": True, "bb": False}, {"ema": False, "bb": True}, {"ema": True, "bb": True}][n % 3]
    return {"ema": ov["ema"], "bb": ov["bb"], "mom": "rsi" if (n // 3) % 2 == 0 else "macd"}


def difficulty_of(ret: float) -> str:
    a = abs(ret)
    if a > 8:
        return "Deceptive"
    if a > 5:
        return "Hard"
    if a > 2.5:
        return "Medium"
    return "Easy"


def format_range(t0: str, t1: str) -> str:
    a, b = parse_iso(t0), parse_iso(t1)
    if not a or not b:
        return ""
    if a.date() == b.date():
        return f"{MONTHS[a.month - 1]} {a.day}, {a.year}"
    if a.year == b.year and a.month == b.month:
        return f"{MONTHS[a.month - 1]} {a.day}–{b.day}, {a.year}"
    if a.year == b.year:
        return f"{MONTHS[a.month - 1]} {a.day} – {MONTHS[b.month - 1]} {b.day}, {a.year}"
    return f"{MONTHS[a.month - 1]} {a.day}, {a.year} – {MONTHS[b.month - 1]} {b.day}, {b.year}"


def cap_bucket(cap: str) -> str:
    if cap == "Mega cap":
        return "Mega cap"
    if cap == "Large cap":
        return "Large cap"
    return "rest"


def quotas(n: int, weights: dict[str, float]) -> dict[str, int]:
    keys = list(weights)
    raw = [weights[k] * n for k in keys]
    out = {k: int(math.floor(v)) for k, v in zip(keys, raw)}
    while sum(out.values()) < n:
        frac = [(raw[i] - out[keys[i]], keys[i]) for i in range(len(keys))]
        frac.sort(reverse=True)
        out[frac[0][1]] += 1
    return out


class Warehouse:
    def __init__(self, key: str):
        self.key = key
        self.cache: dict[str, list[dict]] = {}
        self.last = 0.0

    def _sleep(self) -> None:
        wait = SLEEP_MS / 1000 - (time.time() - self.last)
        if wait > 0:
            time.sleep(wait)

    def fetch(self, path: str) -> dict:
        self._sleep()
        req = urllib.request.Request(
            UPSTREAM + path,
            headers={"Accept": "application/json", "X-API-Key": self.key} if self.key else {"Accept": "application/json"},
        )
        self.last = time.time()
        with urllib.request.urlopen(req, timeout=45) as res:
            return json.loads(res.read().decode())

    def ohlcv(self, ticker: str, tf: str, start: str, end: str) -> list[dict] | None:
        wtf = warehouse_tf(tf)
        adj = "split" if tf == "1D" else "raw"
        limit = 10000 if wtf == "1m" else 500
        ck = f"{ticker}|{tf}|{start}|{end}"
        if ck in self.cache:
            return self.cache[ck]
        path = (
            f"/v1/market/ohlcv/{urllib.parse.quote(ticker)}?timeframe={wtf}"
            f"&start={start}&end={end}&limit={limit}&adjustment={adj}"
        )
        try:
            raw = self.fetch(path)
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, json.JSONDecodeError):
            self.cache[ck] = []
            return None
        bars = parse_bars(raw)
        if tf == "1H":
            bars = resample(bars, 60)
        elif tf == "5m":
            bars = resample(bars, 5)
        self.cache[ck] = bars
        return bars


def pick_meta(pool: list[dict], want: dict, rng: random.Random) -> dict | None:
    matches = [
        m
        for m in pool
        if m["type"] == want["type"]
        and m["s"] == want["sector"]
        and cap_bucket(m["cap"]) == want["cap"]
    ]
    if not matches:
        matches = [m for m in pool if m["type"] == want["type"] and m["s"] == want["sector"]]
    if not matches:
        matches = [m for m in pool if m["type"] == want["type"]]
    if not matches:
        matches = pool
    return rng.choice(matches) if matches else None


def slice_chart(bars: list[dict], meta: dict, tf: str, seq: int, book_date: str, rng: random.Random) -> dict | None:
    if len(bars) < NEED:
        return None
    start = rng.randint(0, max(0, len(bars) - NEED - 2))
    sl = bars[start : start + NEED]
    if len(sl) < NEED:
        return None
    cl = [b["c"] for b in sl]
    anchor = sl[VIS - 1]["c"]
    if not anchor:
        return None
    ret = ((sl[-1]["c"] - anchor) / anchor) * 100
    ind = ind_for(seq)
    names = []
    if ind["ema"]:
        names.append("ema")
    if ind["bb"]:
        names.append("bb")
    names.append(ind["mom"])
    chart = {
        "id": f"{book_date}-{seq:04d}",
        "ticker": meta["t"],
        "name": meta["n"],
        "type": meta["type"],
        "sector": meta["s"],
        "cap": meta["cap"],
        "tf": tf,
        "horizon": HORIZON,
        "vis": VIS,
        "period": format_range(sl[0]["t"], sl[-1]["t"]),
        "t": [to_unix(b["t"]) for b in sl],
        "o": [round(b["o"], 6) for b in sl],
        "h": [round(b["h"], 6) for b in sl],
        "l": [round(b["l"], 6) for b in sl],
        "c": [round(b["c"], 6) for b in sl],
        "v": [round(b["v"], 4) for b in sl],
        "indicators": names,
        "difficulty": difficulty_of(ret),
        "complexity": len(names),
        "outcome": "Long" if ret >= 0 else "Short",
        "ret": round(ret, 4),
    }
    if ind["ema"]:
        chart["ema20"] = [round(x, 6) for x in ema_arr(cl, 20)]
        chart["ema50"] = [round(x, 6) for x in ema_arr(cl, 50)]
    if ind["bb"]:
        u, lo = boll_arr(cl)
        chart["bb_u"] = [round(x, 6) for x in u]
        chart["bb_lo"] = [round(x, 6) for x in lo]
    if ind["mom"] == "rsi":
        chart["rsi"] = [round(x, 4) for x in rsi_arr(cl, 14)]
    else:
        hist, sig = macd_arr(cl)
        chart["macd_hist"] = [round(x, 6) for x in hist]
        chart["macd_signal"] = [round(x, 6) for x in sig]
    return chart


def intents(n: int, rng: random.Random) -> list[dict]:
    tq = quotas(n, MIX["type"])
    sq = quotas(n, MIX["sector"])
    cq = quotas(n, MIX["cap"])
    fq = quotas(n, MIX["tf"])
    types, sectors, caps, tfs = [], [], [], []
    for k, v in tq.items():
        types += [k] * v
    for k, v in sq.items():
        sectors += [k] * v
    for k, v in cq.items():
        caps += [k] * v
    for k, v in fq.items():
        tfs += [k] * v
    rng.shuffle(types)
    rng.shuffle(sectors)
    rng.shuffle(caps)
    rng.shuffle(tfs)
    return [{"type": types[i], "sector": sectors[i], "cap": caps[i], "tf": tfs[i]} for i in range(n)]


def pack_lots(charts: list[dict], n_lots: int, rng: random.Random) -> list[list[dict]]:
    eq = [c for c in charts if c["type"] == "Equity"]
    et = [c for c in charts if c["type"] == "ETF"]
    rng.shuffle(eq)
    rng.shuffle(et)
    by_sec: dict[str, list[dict]] = defaultdict(list)
    for c in eq:
        by_sec[c["sector"]].append(c)
    sectors = list(by_sec.keys()) or ["Technology"]
    lots = []
    for i in range(n_lots):
        lot: list[dict] = []
        for _ in range(2):
            if et:
                lot.append(et.pop())
        order = sectors[i % len(sectors) :] + sectors[: i % len(sectors)]
        guard = 0
        while len(lot) < 10 and guard < 80:
            guard += 1
            progressed = False
            for sec in order:
                q = by_sec.get(sec) or []
                if q:
                    lot.append(q.pop(0))
                    progressed = True
                    if len(lot) >= 10:
                        break
            if not progressed:
                if eq:
                    # leftover equity not in by_sec queues
                    break
                break
        while len(lot) < 10 and eq:
            # drain remaining sector queues
            found = False
            for q in by_sec.values():
                if q:
                    lot.append(q.pop(0))
                    found = True
                    break
            if not found:
                break
        while len(lot) < 10 and et:
            lot.append(et.pop())
        if len(lot) == 10:
            rng.shuffle(lot)
            lots.append(lot)
    return lots


def lot_envelope(lot_id: str, book_date: str, charts: list[dict]) -> dict:
    diffs = {c["difficulty"] for c in charts}
    return {
        "id": lot_id,
        "date": book_date,
        "chartIds": [c["id"] for c in charts],
        "difficulty": "Mixed" if len(diffs) > 1 else next(iter(diffs)),
        "complexity": round(sum(c["complexity"] for c in charts) / len(charts)),
        "sectors": sorted({c["sector"] for c in charts}),
        "indicators": sorted({n for c in charts for n in c["indicators"]}),
    }


def write_redis(r, book_date: str, lots: list[list[dict]]) -> None:
    prefix = f"tape:day:{book_date}"
    n_charts = sum(len(x) for x in lots)
    pipe = r.pipeline()
    pipe.delete(f"{prefix}:lots")
    pipe.hset(
        f"{prefix}:meta",
        mapping={
            "built_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "n_charts": str(n_charts),
            "n_lots": str(len(lots)),
            "status": "ready",
        },
    )
    pipe.expire(f"{prefix}:meta", TTL)
    ids = []
    for i, charts in enumerate(lots):
        lid = f"{i:02d}"
        ids.append(lid)
        env = lot_envelope(lid, book_date, charts)
        pipe.set(f"{prefix}:lot:{lid}", json.dumps(env, separators=(",", ":")), ex=TTL)
        for c in charts:
            pipe.set(f"{prefix}:chart:{c['id']}", json.dumps(c, separators=(",", ":")), ex=TTL)
    if ids:
        pipe.rpush(f"{prefix}:lots", *ids)
        pipe.expire(f"{prefix}:lots", TTL)
    pipe.execute()
    r.set("tape:current", json.dumps({"date": book_date}, separators=(",", ":")))


def main() -> int:
    env = load_env()
    key = env.get("MDC_API_KEY") or os.environ.get("MDC_API_KEY", "")
    url = env.get("REDIS_URL") or os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/0")
    if not key:
        print("MDC_API_KEY missing — set it in .env")
        return 1
    book_date = os.environ.get("TAPE_DATE") or ny_today()
    rng = random.Random(book_date + "|tape-daily")
    try:
        r = connect(url)
        r.set("tape:ping", "1", ex=10)
    except Exception as e:
        print("redis unavailable:", e)
        print("start it with: docker compose up -d redis")
        return 1

    wh = Warehouse(key)
    wanted = intents(N_CHARTS, rng)
    charts: list[dict] = []
    by_diff: dict[str, int] = defaultdict(int)
    min_bin = max(1, int(N_CHARTS * 0.12))
    tries = 0
    max_tries = N_CHARTS * 6
    print(f"sampling {N_CHARTS} charts -> {N_LOTS} lots for {book_date}")

    while len(charts) < N_CHARTS and tries < max_tries:
        want = wanted[len(charts) % len(wanted)]
        meta = pick_meta(UNIVERSE, want, rng)
        tries += 1
        if not meta:
            continue
        start, end = window_for(want["tf"], rng)
        bars = wh.ohlcv(meta["t"], want["tf"], start, end)
        if not bars:
            continue
        chart = slice_chart(bars, meta, want["tf"], len(charts), book_date, rng)
        if not chart:
            continue
        if len(charts) > N_CHARTS * 0.7 and tries < int(max_tries * 0.85):
            short = [d for d in ("Easy", "Medium", "Hard", "Deceptive") if by_diff[d] < min_bin]
            if short and chart["difficulty"] not in short and by_diff[chart["difficulty"]] > min_bin + 20:
                continue
        charts.append(chart)
        by_diff[chart["difficulty"]] += 1
        if len(charts) % 50 == 0:
            print(f"  {len(charts)}/{N_CHARTS}  {dict(by_diff)}")

    charts = charts[:N_CHARTS]
    if len(charts) < N_LOTS * 10:
        print(f"only got {len(charts)} charts, need {N_LOTS * 10}")
        return 1
    charts = charts[: N_LOTS * 10]
    lots = pack_lots(charts, N_LOTS, rng)
    if len(lots) < N_LOTS:
        # last-resort chunking preserves leftover charts
        flat = [c for lot in lots for c in lot]
        leftover = [c for c in charts if c["id"] not in {x["id"] for x in flat}]
        rest = leftover
        while len(lots) < N_LOTS and len(rest) >= 10:
            lots.append(rest[:10])
            rest = rest[10:]
    if len(lots) < N_LOTS:
        print(f"packed {len(lots)} lots, need {N_LOTS}")
        return 1
    lots = lots[:N_LOTS]
    write_redis(r, book_date, lots)
    print(f"wrote tape:current={book_date}  lots={len(lots)}  charts={sum(len(x) for x in lots)}  {dict(by_diff)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
