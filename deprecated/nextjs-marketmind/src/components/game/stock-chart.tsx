"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  atr,
  bollinger,
  ema,
  macd,
  rsi,
  sma,
  vwap,
  type Candle,
} from "@/lib/candles";
import {
  formatAxisTick,
  isPanelIndicator,
  swingLevels,
  type Bar,
  type MarketSeries,
} from "@/lib/market";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type { Bar };

const BULL = "#22C55E";
const BEAR = "#EF4444";
const W = 1000;
const PRICE_GUTTER = 54;
const AXIS_H = 22;
const PAD = { top: 10, right: 8, bottom: 4, left: 8 };

function domainOf(bars: Bar[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const b of bars) {
    if (b.low < min) min = b.low;
    if (b.high > max) max = b.high;
  }
  if (!Number.isFinite(min)) return { min: 0, max: 1 };
  const pad = Math.max((max - min) * 0.06, max * 0.004);
  return { min: min - pad, max: max + pad };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export interface StockChartProps {
  series: MarketSeries;
  height?: number;
  reveal?: boolean;
  onRevealDone?: () => void;
  easyMode?: boolean;
  className?: string;
}

export function StockChart({
  series,
  height: heightHint = 420,
  reveal = false,
  onRevealDone,
  easyMode = false,
  className,
}: StockChartProps) {
  const reduceMotion = useReducedMotion();
  const [revealedCount, setRevealedCount] = useState(0);
  const [ready, setReady] = useState(false);
  const doneRef = useRef(false);
  const [domain, setDomain] = useState(() => domainOf(series.before));

  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const history = series.before;
  const future = series.after;
  const totalBars = history.length + future.length;
  const panels = series.indicators.filter(isPanelIndicator);
  // Prefer the real laid-out box so we never push height back into the parent.
  const height = box.h > 0 ? box.h : heightHint;
  const wrapW = box.w;
  const panelUnit = height < 260 ? 36 : height < 340 ? 44 : 52;
  const panelH = panels.length * panelUnit;
  const targetH = wrapW > 0 ? Math.round((W * height) / wrapW) : Math.round(height * 2.4);
  const plotH = Math.max(height < 220 ? 100 : 140, targetH - panelH - AXIS_H);
  const svgH = plotH + panelH + AXIS_H;
  const plotW = W - PAD.left - PAD.right - PRICE_GUTTER;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset when series changes
  useEffect(() => {
    setRevealedCount(0);
    setReady(false);
    setDomain(domainOf(history));
    doneRef.current = false;
  }, [series.timeframe, history.length, future.length, series.before[0]?.t]);

  // Reveal sequence
  useEffect(() => {
    if (!reveal) {
      setRevealedCount(0);
      setReady(false);
      return;
    }
    if (reduceMotion) {
      setReady(true);
      setRevealedCount(future.length);
      setDomain(domainOf([...history, ...future]));
      if (!doneRef.current) {
        doneRef.current = true;
        onRevealDone?.();
      }
      return;
    }

    let cancelled = false;
    const pause = window.setTimeout(() => {
      if (cancelled) return;
      setReady(true);
      const n = Math.max(1, future.length);
      const interval = Math.max(35, Math.min(90, Math.round(2000 / n)));
      let i = 0;
      const tick = window.setInterval(() => {
        if (cancelled) return;
        i += 1;
        setRevealedCount(i);
        setDomain(domainOf([...history, ...future.slice(0, i)]));
        if (i >= n) {
          window.clearInterval(tick);
          if (!doneRef.current) {
            doneRef.current = true;
            onRevealDone?.();
          }
        }
      }, interval);
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(pause);
    };
  }, [reveal, reduceMotion, future.length, history, future, onRevealDone]);

  const visibleAfter = ready ? future.slice(0, revealedCount) : [];
  const candles: Bar[] = useMemo(
    () => [...history, ...visibleAfter],
    [history, visibleAfter],
  );
  const closes = useMemo(() => candles.map((c) => c.close), [candles]);
  const periods = series.meta.periods;

  const xAt = (i: number) =>
    PAD.left + ((i + 0.5) / Math.max(1, totalBars)) * plotW;
  const slot = plotW / Math.max(1, totalBars);
  const bodyW = Math.max(1.2, slot * 0.74);
  const wickW = Math.max(1.4, bodyW * 0.14);
  const yAt = (price: number) => {
    const t = (price - domain.min) / Math.max(1e-9, domain.max - domain.min);
    return PAD.top + (1 - t) * (plotH - PAD.top - PAD.bottom - 48);
  };
  const volMax = Math.max(...candles.map((c) => c.volume), 1);
  const volBase = plotH - PAD.bottom;
  const volH = 44;

  const active = new Set(series.indicators);
  const emaFast = active.has("ema") ? ema(closes, periods.emaFast) : null;
  const emaSlow = active.has("ema") ? ema(closes, periods.emaSlow) : null;
  const smaLine = active.has("sma")
    ? sma(closes, Math.min(periods.sma, closes.length))
    : null;
  const vwapLine = active.has("vwap") ? vwap(candles as Candle[]) : null;
  const bb = active.has("bollinger")
    ? bollinger(closes, periods.bollinger)
    : null;
  const levels = active.has("support-resistance")
    ? swingLevels(history)
    : null;
  const rsiLine = active.has("rsi") ? rsi(closes, periods.rsi) : null;
  const macdData = active.has("macd") ? macd(closes) : null;
  const atrLine = active.has("atr")
    ? atr(candles as Candle[], periods.atr)
    : null;

  const priceTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let i = 0; i < 5; i++) {
      ticks.push(lerp(domain.min, domain.max, i / 4));
    }
    return ticks;
  }, [domain]);

  const timeTicks = useMemo(() => {
    const count = 6;
    const out: { i: number; label: string }[] = [];
    for (let t = 0; t < count; t++) {
      const i = Math.round((t / (count - 1)) * (candles.length - 1));
      if (i < 0 || i >= candles.length) continue;
      out.push({
        i,
        label: formatAxisTick(candles[i].t, series.timeframe, easyMode),
      });
    }
    return out;
  }, [candles, series.timeframe, easyMode]);

  function linePath(values: (number | null)[]): string {
    let d = "";
    let started = false;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (v == null) {
        started = false;
        continue;
      }
      const cmd = started ? "L" : "M";
      d += `${cmd}${xAt(i).toFixed(2)},${yAt(v).toFixed(2)} `;
      started = true;
    }
    return d;
  }

  const decisionX = xAt(history.length - 0.5) + slot * 0.5;
  const fogX = PAD.left + (history.length / Math.max(1, totalBars)) * plotW;
  const showFog = !reveal || revealedCount < future.length;

  const lastClose = candles[candles.length - 1]?.close ?? 0;
  const decisionClose = history[history.length - 1]?.close ?? lastClose;
  const volAvg =
    candles.reduce((s, c) => s + c.volume, 0) / Math.max(1, candles.length);
  const lastVol = candles[candles.length - 1]?.volume ?? 0;
  const volVsAvg = volAvg > 0 ? lastVol / volAvg : 1;
  const lastRsi = rsiLine?.at(-1) ?? null;
  const rsiTone =
    lastRsi == null
      ? ""
      : lastRsi >= 70
        ? "Overbought"
        : lastRsi <= 30
          ? "Oversold"
          : "Neutral";

  function formatAxisPrice(p: number): string {
    if (!decisionClose) return formatPrice(p);
    const pct = ((p - decisionClose) / decisionClose) * 100;
    const sign = pct > 0 ? "+" : "";
    return `${sign}${pct.toFixed(1)}%`;
  }

  // Legend values
  const legend: { label: string; color: string }[] = [];
  if (emaFast) {
    const v = emaFast.at(-1);
    if (v != null)
      legend.push({
        label: `EMA ${periods.emaFast} · ${formatPrice(v)}`,
        color: "var(--blue)",
      });
  }
  if (emaSlow) {
    const v = emaSlow.at(-1);
    if (v != null)
      legend.push({
        label: `EMA ${periods.emaSlow} · ${formatPrice(v)}`,
        color: "var(--gold)",
      });
  }
  if (rsiLine) {
    const v = rsiLine.at(-1);
    if (v != null)
      legend.push({ label: `RSI ${v.toFixed(1)}`, color: "#a855f7" });
  }

  return (
    <div
      ref={wrapRef}
      className={cn("relative h-full w-full overflow-hidden select-none", className)}
    >
      {easyMode && legend.length > 0 && (
        <div className="pointer-events-none absolute left-1 top-1 z-10 flex flex-wrap gap-x-2 gap-y-0.5">
          {legend.map((l) => (
            <span
              key={l.label}
              className="text-[9px] font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
              style={{ color: l.color }}
            >
              {l.label}
            </span>
          ))}
        </div>
      )}
      <svg
        viewBox={`0 0 ${W} ${svgH}`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Market chart"
      >
        {/* Price grid */}
        {priceTicks.map((p) => (
          <g key={p}>
            <line
              x1={PAD.left}
              x2={PAD.left + plotW}
              y1={yAt(p)}
              y2={yAt(p)}
              stroke="var(--chart-grid)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={W - 4}
              y={yAt(p) + 3}
              textAnchor="end"
              fontSize={10}
              fontWeight={700}
              fill="var(--ink-muted)"
            >
              {formatAxisPrice(p)}
            </text>
          </g>
        ))}

        {/* Bollinger fill */}
        {bb && (
          <path
            d={(() => {
              let d = "";
              let started = false;
              for (let i = 0; i < bb.upper.length; i++) {
                const u = bb.upper[i];
                if (u == null) {
                  started = false;
                  continue;
                }
                d += `${started ? "L" : "M"}${xAt(i).toFixed(2)},${yAt(u).toFixed(2)} `;
                started = true;
              }
              for (let i = bb.lower.length - 1; i >= 0; i--) {
                const l = bb.lower[i];
                if (l == null) continue;
                d += `L${xAt(i).toFixed(2)},${yAt(l).toFixed(2)} `;
              }
              return d + "Z";
            })()}
            fill="var(--blue)"
            opacity={0.08}
          />
        )}

        {/* Volume */}
        {candles.map((c, i) => {
          const h = (c.volume / volMax) * volH;
          const up = c.close >= c.open;
          return (
            <rect
              key={`v-${c.t}`}
              x={xAt(i) - bodyW / 2}
              y={volBase - h}
              width={bodyW}
              height={h}
              fill={up ? BULL : BEAR}
              opacity={active.has("volume") ? 0.35 : 0.18}
            />
          );
        })}
        <text
          x={PAD.left}
          y={volBase - volH + 10}
          fontSize={9}
          fontWeight={800}
          fill="var(--ink-muted)"
        >
          VOL
        </text>
        <text
          x={PAD.left + plotW}
          y={volBase - volH + 10}
          textAnchor="end"
          fontSize={9}
          fontWeight={800}
          fill={volVsAvg >= 1 ? BULL : "var(--ink-muted)"}
        >
          {volVsAvg.toFixed(2)}x avg
        </text>

        {/* Overlay lines */}
        {emaFast && (
          <path
            d={linePath(emaFast)}
            fill="none"
            stroke="var(--blue)"
            strokeWidth={1.4}
            vectorEffect="non-scaling-stroke"
          />
        )}
        {emaSlow && (
          <path
            d={linePath(emaSlow)}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={1.4}
            vectorEffect="non-scaling-stroke"
          />
        )}
        {smaLine && (
          <path
            d={linePath(smaLine)}
            fill="none"
            stroke="#64748b"
            strokeWidth={1.3}
            vectorEffect="non-scaling-stroke"
          />
        )}
        {vwapLine && (
          <path
            d={linePath(vwapLine)}
            fill="none"
            stroke="#06b6d4"
            strokeWidth={1.3}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {bb && (
          <>
            <path
              d={linePath(bb.upper)}
              fill="none"
              stroke="var(--blue)"
              strokeWidth={1}
              opacity={0.55}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={linePath(bb.lower)}
              fill="none"
              stroke="var(--blue)"
              strokeWidth={1}
              opacity={0.55}
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {levels && (
          <>
            {[levels.support, levels.resistance].map((lvl, idx) => (
              <g key={idx}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotW}
                  y1={yAt(lvl)}
                  y2={yAt(lvl)}
                  stroke={idx === 0 ? BULL : BEAR}
                  strokeWidth={1}
                  strokeDasharray="5 4"
                  opacity={0.7}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={PAD.left + plotW - 2}
                  y={yAt(lvl) - 3}
                  textAnchor="end"
                  fontSize={9}
                  fontWeight={700}
                  fill={idx === 0 ? BULL : BEAR}
                >
                  {formatPrice(lvl)}
                </text>
              </g>
            ))}
          </>
        )}

        {/* Candles */}
        {candles.map((c, i) => {
          const up = c.close >= c.open;
          const color = up ? BULL : BEAR;
          const yHigh = yAt(c.high);
          const yLow = yAt(c.low);
          const yOpen = yAt(c.open);
          const yClose = yAt(c.close);
          const top = Math.min(yOpen, yClose);
          const body = Math.max(1, Math.abs(yClose - yOpen));
          const isNew = i >= history.length;
          const el = (
            <g key={c.t}>
              <line
                x1={xAt(i)}
                x2={xAt(i)}
                y1={yHigh}
                y2={yLow}
                stroke={color}
                strokeWidth={wickW}
              />
              <rect
                x={xAt(i) - bodyW / 2}
                y={top}
                width={bodyW}
                height={body}
                fill={color}
                rx={1}
              />
            </g>
          );
          if (isNew && !reduceMotion) {
            return (
              <motion.g
                key={c.t}
                initial={{ opacity: 0, scaleY: 0.25 }}
                animate={{ opacity: 1, scaleY: 1 }}
                style={{ originY: `${yOpen}px` }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                {el}
              </motion.g>
            );
          }
          return el;
        })}

        {/* Decision divider + fog */}
        <line
          x1={decisionX}
          x2={decisionX}
          y1={PAD.top}
          y2={plotH - PAD.bottom}
          stroke="var(--ink-muted)"
          strokeWidth={1}
          strokeDasharray="3 3"
          opacity={0.45}
          vectorEffect="non-scaling-stroke"
        />
        {showFog && (
          <g>
            <rect
              x={fogX}
              y={PAD.top}
              width={PAD.left + plotW - fogX}
              height={plotH - PAD.top - PAD.bottom}
              fill="url(#fogGrad)"
              opacity={0.85}
            />
            <rect
              x={fogX}
              y={PAD.top}
              width={PAD.left + plotW - fogX}
              height={plotH - PAD.top - PAD.bottom}
              fill="url(#futureHatch)"
            />
            {/* CUT marker on the divider */}
            <rect
              x={fogX - 22}
              y={PAD.top + 2}
              width={44}
              height={15}
              rx={4}
              fill="#7b7bff"
              opacity={0.92}
            />
            <text
              x={fogX}
              y={PAD.top + 13}
              textAnchor="middle"
              fontSize={9}
              fontWeight={800}
              letterSpacing={1.5}
              fill="#0b0c10"
            >
              CUT
            </text>
            {/* Rotated prompt down the hidden zone */}
            <text
              x={PAD.left + plotW - 8}
              y={PAD.top + (plotH - PAD.top - PAD.bottom) / 2}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              letterSpacing={2}
              fill="var(--ink-muted)"
              opacity={0.75}
              transform={`rotate(90 ${PAD.left + plotW - 8} ${
                PAD.top + (plotH - PAD.top - PAD.bottom) / 2
              })`}
            >
              NEXT MOVE?
            </text>
          </g>
        )}

        <defs>
          <linearGradient id="fogGrad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-fog)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--chart-fog)" stopOpacity={0.92} />
          </linearGradient>
          <pattern
            id="futureHatch"
            width={10}
            height={10}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={10}
              stroke="var(--ink-muted)"
              strokeWidth={1}
              opacity={0.18}
              vectorEffect="non-scaling-stroke"
            />
          </pattern>
        </defs>

        {/* Last price badge */}
        <rect
          x={W - PRICE_GUTTER + 2}
          y={yAt(lastClose) - 8}
          width={PRICE_GUTTER - 6}
          height={16}
          rx={4}
          fill={
            lastClose >= (candles[0]?.close ?? lastClose) ? BULL : BEAR
          }
        />
        <text
          x={W - 8}
          y={yAt(lastClose) + 3}
          textAnchor="end"
          fontSize={9}
          fontWeight={800}
          fill="#fff"
        >
          {formatPrice(lastClose)}
        </text>

        {/* Panels */}
        {panels.map((id, pi) => {
          const top = plotH + pi * 56;
          const h = 50;
          if (id === "rsi" && rsiLine) {
            const yR = (v: number) => top + 6 + (1 - v / 100) * (h - 12);
            return (
              <g key={id}>
                <text
                  x={PAD.left}
                  y={top + 10}
                  fontSize={9}
                  fontWeight={800}
                  fill="var(--ink-muted)"
                >
                  RSI {periods.rsi}
                </text>
                {lastRsi != null && (
                  <text
                    x={PAD.left + plotW}
                    y={top + 10}
                    textAnchor="end"
                    fontSize={9}
                    fontWeight={800}
                    fill="#a855f7"
                  >
                    {lastRsi.toFixed(1)} · {rsiTone}
                  </text>
                )}
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotW}
                  y1={yR(70)}
                  y2={yR(70)}
                  stroke="var(--chart-grid)"
                  strokeWidth={1}
                />
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotW}
                  y1={yR(30)}
                  y2={yR(30)}
                  stroke="var(--chart-grid)"
                  strokeWidth={1}
                />
                <path
                  d={(() => {
                    let d = "";
                    let started = false;
                    for (let i = 0; i < rsiLine.length; i++) {
                      const v = rsiLine[i];
                      if (v == null) {
                        started = false;
                        continue;
                      }
                      d += `${started ? "L" : "M"}${xAt(i).toFixed(2)},${yR(v).toFixed(2)} `;
                      started = true;
                    }
                    return d;
                  })()}
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth={1.3}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          }
          if (id === "macd" && macdData) {
            const vals = macdData.hist.filter((v): v is number => v != null);
            const max = Math.max(...vals.map(Math.abs), 1e-6);
            const mid = top + h / 2;
            return (
              <g key={id}>
                <text
                  x={PAD.left}
                  y={top + 10}
                  fontSize={9}
                  fontWeight={800}
                  fill="var(--ink-muted)"
                >
                  MACD
                </text>
                {macdData.hist.map((v, i) =>
                  v == null ? null : (
                    <rect
                      key={i}
                      x={xAt(i) - bodyW / 2}
                      y={v >= 0 ? mid - (v / max) * (h / 2 - 4) : mid}
                      width={bodyW}
                      height={Math.max(1, (Math.abs(v) / max) * (h / 2 - 4))}
                      fill={v >= 0 ? BULL : BEAR}
                      opacity={0.75}
                    />
                  ),
                )}
              </g>
            );
          }
          if (id === "atr" && atrLine) {
            const vals = atrLine.filter((v): v is number => v != null);
            const max = Math.max(...vals, 1e-6);
            const yA = (v: number) => top + 8 + (1 - v / max) * (h - 14);
            return (
              <g key={id}>
                <text
                  x={PAD.left}
                  y={top + 10}
                  fontSize={9}
                  fontWeight={800}
                  fill="var(--ink-muted)"
                >
                  ATR
                </text>
                <path
                  d={(() => {
                    let d = "";
                    let started = false;
                    for (let i = 0; i < atrLine.length; i++) {
                      const v = atrLine[i];
                      if (v == null) {
                        started = false;
                        continue;
                      }
                      d += `${started ? "L" : "M"}${xAt(i).toFixed(2)},${yA(v).toFixed(2)} `;
                      started = true;
                    }
                    return d;
                  })()}
                  fill="none"
                  stroke="#f97316"
                  strokeWidth={1.3}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          }
          return null;
        })}

        {/* Time axis */}
        {timeTicks.map((t) => (
          <text
            key={t.i}
            x={xAt(t.i)}
            y={svgH - 6}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            fill="var(--ink-muted)"
          >
            {t.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
