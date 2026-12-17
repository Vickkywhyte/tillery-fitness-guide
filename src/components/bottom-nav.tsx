"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Dumbbell, TrendingUp, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { name: "Today", href: "/today", icon: CalendarDays },
  { name: "Plan", href: "/plan", icon: Dumbbell },
  { name: "Progress", href: "/progress", icon: TrendingUp },
  { name: "Meals", href: "/meals", icon: UtensilsCrossed },
];

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/onboarding" || pathname === "/guide") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg sm:static sm:border-b sm:border-t-0 sm:pb-0">
      <div className="mx-auto flex max-w-lg items-center justify-around sm:max-w-2xl sm:justify-center sm:gap-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || (pathname === "/" && tab.href === "/today");
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors sm:flex-row sm:flex-initial sm:gap-2 sm:rounded-lg sm:px-4 sm:py-2 sm:text-sm",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className={cn("h-5 w-5", isActive && "text-primary")} />
              <span>{tab.name}</span>
              {isActive && (
                <span className="absolute bottom-0 h-0.5 w-10 rounded-full bg-primary sm:hidden" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
