import { cn } from "@/lib/utils";

const B_PATH =
  "M17 12h15.5a9.5 9.5 0 0 1 7.4 15.5C45 29.6 48 34.4 48 39.5 48 46.4 42.4 52 35.5 52H17zM25 19v7h7a3.5 3.5 0 0 0 0-7zM31.5 32.5c-3.2 0-5.5 4-5.5 6.8 0 3 2.5 5.2 5.5 5.2s5.5-2.2 5.5-5.2c0-2.8-2.3-6.8-5.5-6.8z";

/** The BaggaFarms mark: a "B" whose lower counter is an egg, on a rounded tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-7 shrink-0", className)}>
      <rect width="64" height="64" rx="15" className="fill-primary" />
      <path d={B_PATH} fillRule="evenodd" className="fill-primary-foreground" />
    </svg>
  );
}

/** Mark plus the "BaggaFarms" wordmark. */
export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground", className)}>
      <LogoMark className={markClassName} />
      BaggaFarms
    </span>
  );
}
