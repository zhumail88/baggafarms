import { BookText, Bird, ClipboardPen, LayoutGrid, Truck } from "lucide-react";

export const navItems: {
  name: string;
  short: string;
  href: string;
  icon: typeof LayoutGrid;
  ownerOnly?: boolean;
}[] = [
  { name: "Overview", short: "Overview", href: "/dashboard", icon: LayoutGrid },
  { name: "Flocks", short: "Flocks", href: "/flocks", icon: Bird },
  { name: "Daily log", short: "Log", href: "/logs", icon: ClipboardPen },
  { name: "Dispatch", short: "Dispatch", href: "/dispatch", icon: Truck },
  { name: "Ledger", short: "Ledger", href: "/ledger", icon: BookText, ownerOnly: true },
];

/** Links this user may open: the ledger is for the owner only. */
export function visibleNavItems(isOwner: boolean) {
  return navItems.filter((item) => isOwner || !item.ownerOnly);
}
