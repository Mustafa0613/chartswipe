import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "bull" | "bear" | "research" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--blue)] text-white hover:bg-[var(--blue-hover)] shadow-[0_6px_16px_rgba(37,99,235,0.28)]",
  secondary:
    "bg-white text-[var(--ink)] border border-[var(--border-strong)] hover:bg-[var(--bg)]",
  ghost: "bg-transparent text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-black/5",
  bull: "bg-[var(--success)] text-white hover:brightness-95 shadow-[0_6px_16px_rgba(34,197,94,0.25)]",
  bear: "bg-[var(--red)] text-white hover:brightness-95 shadow-[0_6px_16px_rgba(239,68,68,0.25)]",
  research:
    "bg-white text-[var(--ink)] border border-[var(--border)] hover:border-[var(--blue)] hover:bg-[var(--blue-soft)]",
  danger:
    "bg-[var(--red-soft)] text-[var(--red)] border border-[var(--red)]/30 hover:bg-red-100",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm rounded-full",
  md: "h-11 px-5 text-sm rounded-full font-bold",
  lg: "h-14 px-7 text-base rounded-full font-bold",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", disabled, ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
