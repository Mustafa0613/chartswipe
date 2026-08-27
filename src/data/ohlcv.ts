export type Bar = { o: number; h: number; l: number; c: number; v: number; t: string };

export type Tf = "5m" | "1H" | "4H" | "1D";

export function warehouseTf(tf: Tf): "1m" | "4h" | "daily" {
  if (tf === "4H") return "4h";
  if (tf === "1D") return "daily";
  return "1m"; // 5m and 1H — warehouse 5m is empty
}

function bucketStart(iso: string, minutes: number): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const ms = minutes * 60 * 1000;
  return new Date(Math.floor(d.getTime() / ms) * ms).toISOString();
}

function resample(bars: Bar[], minutes: number): Bar[] {
  const buckets = new Map<string, Bar[]>();
  const order: string[] = [];
  for (const b of bars) {
    const k = bucketStart(b.t, minutes);
    let slice = buckets.get(k);
    if (!slice) {
      slice = [];
      buckets.set(k, slice);
      order.push(k);
    }
    slice.push(b);
  }
  return order.map((k) => {
    const slice = buckets.get(k)!;
    return {
      t: k,
      o: slice[0].o,
      h: Math.max(...slice.map((x) => x.h)),
      l: Math.min(...slice.map((x) => x.l)),
      c: slice[slice.length - 1].c,
      v: slice.reduce((s, x) => s + (x.v || 0), 0),
    };
  });
}

export function resampleTo5m(bars: Bar[]): Bar[] {
  return resample(bars, 5);
}

export function resampleTo1H(bars: Bar[]): Bar[] {
  return resample(bars, 60);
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
