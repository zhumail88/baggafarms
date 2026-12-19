import { cn } from "@/lib/utils";
import { flockAgeDays } from "@/lib/format";

/** Flock age in days since arrival, e.g. "D23". */
export function DayTag({ arrivalDate, className }: { arrivalDate: string; className?: string }) {
  const days = flockAgeDays(arrivalDate);
  return (
    <span
      title={`Day ${days} since arrival`}
      className={cn(
        "inline-flex h-5 items-center rounded-sm bg-muted px-1.5 font-mono text-xs text-subtle",
        className
      )}
    >
      D{days}
    </span>
  );
}
