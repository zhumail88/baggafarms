"use client";

import { useLinkStatus } from "next/link";
import type { LucideIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

/** Nav icon that turns into a spinner while its page is loading. Must sit inside a <Link>. */
export function NavIcon({
  icon: Icon,
  className,
  strokeWidth = 1.5,
}: {
  icon: LucideIcon;
  className?: string;
  strokeWidth?: number;
}) {
  const { pending } = useLinkStatus();
  if (pending) return <Spinner className={className} strokeWidth={strokeWidth} />;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden />;
}
