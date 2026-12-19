"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";
import { navItems } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-62 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-6 md:flex print:hidden">
      <Link
        href="/dashboard"
        className="mx-3 mb-8 rounded-sm text-lg font-medium tracking-tight text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        BaggaFarms
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                isActive
                  ? "border-border bg-sidebar-accent font-medium text-foreground shadow-xs"
                  : "border-transparent text-subtle hover:bg-black/4 hover:text-foreground"
              )}
            >
              <Icon
                className={cn("size-4", isActive ? "text-primary" : "text-muted-foreground")}
                strokeWidth={1.5}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <form action={logout} className="mt-auto">
        <button
          type="submit"
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-subtle transition-colors hover:bg-black/4 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <LogOut className="size-4 text-muted-foreground" strokeWidth={1.5} />
          Sign out
        </button>
      </form>
    </aside>
  );
}
