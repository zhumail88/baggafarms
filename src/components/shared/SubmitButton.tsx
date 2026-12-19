"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** Button that shows a spinner and its pending label while work is in progress. */
export function SubmitButton({
  pending,
  pendingLabel,
  children,
  disabled,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { pending: boolean; pendingLabel: string }) {
  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending}
      className={cn("disabled:aria-busy:opacity-90", className)}
      {...props}
    >
      {pending && <Spinner />}
      {pending ? pendingLabel : children}
    </Button>
  );
}
