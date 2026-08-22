"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, Briefcase, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const links: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/learn", label: "Learn", icon: Map },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/onboarding") || pathname.startsWith("/play/")) {
    return null;
  }

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-white/95 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1.5 md:max-w-2xl">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[10px] font-bold transition",
                  active
                    ? "text-[var(--blue)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-soft)]",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-2xl transition",
                    active ? "bg-[var(--blue-soft)]" : "bg-transparent",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SideNav() {
  return null;
}
