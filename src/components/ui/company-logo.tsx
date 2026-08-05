"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function CompanyLogo({
  company,
  ticker,
  logoUrl,
  logoDomain,
  size = 56,
  className,
}: {
  company: string;
  ticker: string;
  logoUrl?: string;
  logoDomain?: string;
  size?: number;
  className?: string;
}) {
  const sources = [
    logoUrl,
    ticker
      ? `https://assets.parqet.com/logos/symbol/${ticker.toUpperCase()}`
      : undefined,
    logoDomain
      ? `https://www.google.com/s2/favicons?sz=128&domain=${logoDomain}`
      : undefined,
    logoDomain
      ? `https://icons.duckduckgo.com/ip3/${logoDomain}.ico`
      : undefined,
  ].filter(Boolean) as string[];

  const [srcIndex, setSrcIndex] = useState(0);
  const src = sources[srcIndex];
  const failed = !src || srcIndex >= sources.length;

  if (failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl border-2 border-[var(--purple)] bg-[var(--purple-soft)] font-display text-sm font-bold text-[var(--purple-deep)]",
          className,
        )}
        style={{ width: size, height: size }}
        aria-label={company}
      >
        {ticker.slice(0, 2)}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-2xl border-2 border-[var(--gray)] bg-white shadow-sm",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {/* Native img handles remote SVG logos more reliably than next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${company} logo`}
        width={size}
        height={size}
        className="h-full w-full object-contain p-1.5"
        onError={() => setSrcIndex((i) => i + 1)}
      />
    </div>
  );
}
