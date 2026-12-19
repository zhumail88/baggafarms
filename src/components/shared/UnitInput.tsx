import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

/** Numeric input with figures in mono, right-aligned, and a unit after them. */
export function UnitInput({
  unit,
  prefix,
  className,
  ...props
}: React.ComponentProps<typeof Input> & { unit?: string; prefix?: string }) {
  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
          {prefix}
        </span>
      )}
      <Input
        inputMode="decimal"
        className={cn(
          "font-mono tabular-nums",
          unit ? "pr-16 text-right" : "",
          prefix ? "pl-11" : "",
          className
        )}
        {...props}
      />
      {unit && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
          {unit}
        </span>
      )}
    </div>
  );
}
