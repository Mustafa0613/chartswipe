import { cn } from "@/lib/utils";

export function Surface({
  children,
  className,
  interactive,
  tone = "default",
}: {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  tone?: "default" | "purple" | "blue";
}) {
  return (
    <div
      className={cn(
        "rounded-[22px] border border-[var(--border)] bg-white shadow-[var(--shadow)]",
        tone === "blue" && "bg-[var(--blue-soft)]/40",
        tone === "purple" && "bg-[var(--blue-soft)]/50",
        interactive &&
          "transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)] active:scale-[0.99]",
        className,
      )}
    >
      {children}
    </div>
  );
}
