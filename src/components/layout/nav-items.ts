import { BookText, Bird, ClipboardPen, LayoutGrid, Truck } from "lucide-react";

export const navItems = [
  { name: "Overview", short: "Overview", href: "/dashboard", icon: LayoutGrid },
  { name: "Flocks", short: "Flocks", href: "/flocks", icon: Bird },
  { name: "Daily log", short: "Log", href: "/logs", icon: ClipboardPen },
  { name: "Dispatch", short: "Dispatch", href: "/dispatch", icon: Truck },
  { name: "Ledger", short: "Ledger", href: "/ledger", icon: BookText },
];
