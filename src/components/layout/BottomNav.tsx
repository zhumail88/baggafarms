"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { visibleNavItems } from "./nav-items";
import { NavIcon } from "./NavIcon";

export function BottomNav({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();
  const items = visibleNavItems(isOwner);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      <div className={cn("grid h-16", items.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs transition-colors focus-visible:bg-muted focus-visible:outline-none",
                isActive ? "font-medium text-primary" : "text-muted-foreground"
              )}
            >
              <NavIcon icon={item.icon} className="size-5" strokeWidth={isActive ? 1.75 : 1.5} />
              {item.short}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
