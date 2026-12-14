"use client";

import { useState, useTransition } from "react";
import { login } from "@/app/actions/auth";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/Field";
import { Logo } from "@/components/brand/Logo";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const res = await login(formData);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <Logo className="text-xl" markClassName="size-9" />
        <p className="mt-1 text-sm text-subtle">Sign in to the farm records</p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
        >
          <Field id="email" label="Email">
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </Field>
          <Field id="password" label="Password">
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </Field>

          {error && <p className="text-sm text-loss" role="alert">{error}</p>}

          <SubmitButton size="lg" pending={isPending} pendingLabel="Signing in" className="mt-2 w-full">
            Sign in
          </SubmitButton>
        </form>
      </div>
    </main>
  );
}
