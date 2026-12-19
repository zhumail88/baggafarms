import { Skeleton } from "@/components/ui/skeleton";
import { Panel } from "@/components/shared/Panel";

/** Placeholder shown the moment a page is opened, while its data loads. */
export function PageSkeleton({
  variant,
  action = false,
}: {
  variant: "stats" | "table" | "form";
  action?: boolean;
}) {
  return (
    <div role="status" aria-label="Loading page">
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-40 bg-black/6" />
          <Skeleton className="h-4 w-64 max-w-[70vw] bg-black/6" />
        </div>
        {action && <Skeleton className="h-10 w-32 rounded-lg bg-black/6" />}
      </div>

      {variant === "stats" && (
        <div className="flex flex-col gap-6">
          <Panel className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3 bg-card p-4 sm:p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))}
          </Panel>
          <Panel className="p-5">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="mt-6 h-60 w-full md:h-68" />
          </Panel>
        </div>
      )}

      {variant === "table" && (
        <Panel>
          <div className="border-b border-border px-5 py-3">
            <Skeleton className="h-4 w-32" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex h-12 items-center justify-between gap-6 border-b border-border px-5 last:border-b-0">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </Panel>
      )}

      {variant === "form" && (
        <Panel className="flex max-w-2xl flex-col gap-6 p-5 md:p-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-4">
              <Skeleton className="h-4 w-28" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
          ))}
          <Skeleton className="h-11 w-full rounded-lg sm:w-32" />
        </Panel>
      )}
      <span className="sr-only">Loading</span>
    </div>
  );
}
