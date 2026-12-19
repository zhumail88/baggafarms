"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createTransaction } from "@/app/actions/ledger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "@/components/shared/Field";
import { UnitInput } from "@/components/shared/UnitInput";
import { SubmitButton } from "@/components/shared/SubmitButton";

type EntryType = "income" | "expense";

const categories: Record<EntryType, { value: string; label: string }[]> = {
  income: [{ value: "Payment", label: "Payment from buyer" }],
  expense: [
    { value: "Feed", label: "Feed" },
    { value: "Medicine & Vaccines", label: "Medicine and vaccines" },
    { value: "Transport", label: "Transport" },
    { value: "Credit Dispatch", label: "Credit sale to buyer (adds debt)" },
  ],
};

export default function TransactionModal() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<EntryType>("income");
  const [category, setCategory] = useState(categories.income[0].value);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function changeType(next: string) {
    const t = next as EntryType;
    setType(t);
    setCategory(categories[t][0].value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("type", type);
    startTransition(async () => {
      const res = await createTransaction(formData);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setError(null);
      setOpen(false);
      toast.success(type === "income" ? "Payment recorded" : "Entry recorded");
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus strokeWidth={1.75} />
          Add entry
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add ledger entry</DialogTitle>
          <DialogDescription>Amounts are in Pakistani rupees.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Tabs value={type} onValueChange={changeType}>
            <TabsList className="w-full">
              <TabsTrigger value="income">Payment received</TabsTrigger>
              <TabsTrigger value="expense">Expense or credit</TabsTrigger>
            </TabsList>
          </Tabs>

          <Field id="category" label="Category">
            <Select key={type} name="category" required value={category} onValueChange={setCategory}>
              <SelectTrigger id="category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {categories[type].map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field
            id="buyer_name"
            label="Buyer"
            hint={type === "expense" && category !== "Credit Dispatch" ? "Leave empty for farm expenses" : undefined}
          >
            <Input
              id="buyer_name"
              name="buyer_name"
              placeholder="Al-Madina Traders"
              autoComplete="off"
              required={category === "Payment" || category === "Credit Dispatch"}
            />
          </Field>

          <Field id="amount" label="Amount">
            <UnitInput id="amount" name="amount" type="number" min={1} required inputMode="numeric" prefix="Rs." placeholder="50000" />
          </Field>

          <Field id="notes" label="Notes">
            <Input id="notes" name="notes" placeholder="Bank transfer, cash, invoice number" autoComplete="off" />
          </Field>

          {error && <p className="text-sm text-loss" role="alert">{error}</p>}

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <SubmitButton pending={isPending} pendingLabel="Saving">
              Save entry
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
