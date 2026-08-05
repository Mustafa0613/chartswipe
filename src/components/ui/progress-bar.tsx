import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  className,
  barClassName,
  height = "h-2.5",
}: {
  value: number;
  className?: string;
  barClassName?: string;
  height?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-[var(--gray)]",
        height,
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full xp-gradient transition-all duration-500", barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
