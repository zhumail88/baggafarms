import { cn } from "@/lib/utils";

/** White surface on the page background, with a hairline edge. */
export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}
      {...props}
    />
  );
}

export function PanelHeader({
  title,
  aside,
  className,
}: {
  title: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1 px-4 pt-5 pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:px-5", className)}>
      <h2 className="text-[0.9375rem] font-medium text-foreground">{title}</h2>
      {aside && <div className="text-xs text-muted-foreground">{aside}</div>}
    </div>
  );
}
