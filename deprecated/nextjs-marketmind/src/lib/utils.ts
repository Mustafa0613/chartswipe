import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isYesterday, parseISO, startOfWeek } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function todayKey(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function weekKey(): string {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");
}

export function isSameDay(a: string | null, b: string): boolean {
  return a === b;
}

export function streakContinues(lastPlayDate: string | null): {
  continue: boolean;
  broken: boolean;
} {
  if (!lastPlayDate) return { continue: false, broken: false };
  const today = todayKey();
  if (lastPlayDate === today) return { continue: true, broken: false };
  if (isYesterday(parseISO(lastPlayDate))) {
    return { continue: true, broken: false };
  }
  return { continue: false, broken: true };
}

export function formatPercent(n: number, digits = 1): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}%`;
}

export function formatPrice(n: number): string {
  if (n >= 1000) {
    return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }
  return `$${n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function accuracyPct(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}
