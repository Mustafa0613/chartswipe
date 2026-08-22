export type Bar = { o: number; h: number; l: number; c: number; v: number; t: string };

export type Tf = "5m" | "1H" | "4H" | "1D";

export function warehouseTf(tf: Tf): "5m" | "4h" | "daily" {
  if (tf === "5m") return "5m";
  if (tf === "4H") return "4h";
  if (tf === "1D") return "daily";
  return "5m"; // 1H is resampled from 5m
}

export function resampleTo1H(bars: Bar[]): Bar[] {
  const out: Bar[] = [];
  for (let i = 0; i + 11 < bars.length; i += 12) {
    const slice = bars.slice(i, i + 12);
    out.push({
      t: slice[0].t,
      o: slice[0].o,
      h: Math.max(...slice.map((b) => b.h)),
      l: Math.min(...slice.map((b) => b.l)),
      c: slice[slice.length - 1].c,
      v: slice.reduce((s, b) => s + (b.v || 0), 0),
    });
  }
  return out;
}

export function parseBars(raw: unknown): Bar[] {
  const body = raw as { bars?: Array<Record<string, unknown>> };
  const bars = body.bars || [];
  const out: Bar[] = [];
  for (const b of bars) {
    const o = Number(b.open), h = Number(b.high), l = Number(b.low), c = Number(b.close);
    if (![o, h, l, c].every((x) => Number.isFinite(x))) continue;
    out.push({ o, h, l, c, v: Number(b.volume) || 0, t: String(b.timestamp || "") });
  }
  return out;
}
