"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";
import { visibleNavItems } from "./nav-items";
import { NavIcon } from "./NavIcon";
import { SignOutButton } from "./SignOutButton";
import { Logo } from "@/components/brand/Logo";

export function Sidebar({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-62 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-6 md:flex print:hidden">
      <Link
        href="/dashboard"
        className="mx-3 mb-8 self-start rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Logo className="text-lg" />
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {visibleNavItems(isOwner).map((item) => {
          const isActive = pathname.startsWith(item.href);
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
              <NavIcon icon={item.icon} className={cn("size-4", isActive ? "text-primary" : "text-muted-foreground")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <form action={logout} className="mt-auto">
        <SignOutButton />
      </form>
    </aside>
  );
}
