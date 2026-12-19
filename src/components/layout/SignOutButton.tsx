"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-subtle transition-colors hover:bg-black/4 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-70"
    >
      {pending ? (
        <Spinner className="size-4 text-muted-foreground" strokeWidth={1.5} />
      ) : (
        <LogOut className="size-4 text-muted-foreground" strokeWidth={1.5} />
      )}
      {pending ? "Signing out" : "Sign out"}
    </button>
  );
}
