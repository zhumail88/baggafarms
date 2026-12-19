import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

export function Field({
  id,
  label,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id} className="font-normal text-subtle">
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Groups fields under a quiet heading, separated from the next group by a hairline. */
export function FieldGroup({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-4 border-t border-border pt-6 first:border-t-0 first:pt-0", className)}>
      <h2 className="text-[0.9375rem] font-medium text-foreground">{title}</h2>
      {children}
    </section>
  );
}
