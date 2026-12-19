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
import type { FlockOption } from "@/components/shared/FlockSelect";
import { ledgerCategories } from "@/lib/ledger";
import type { TransactionType } from "@/lib/types";

const successMessage: Record<TransactionType, string> = {
  payment: "Payment recorded",
  expense: "Expense recorded",
  income: "Income recorded",
};

export default function TransactionModal({ flocks }: { flocks: FlockOption[] }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<TransactionType>("payment");
  const [category, setCategory] = useState(ledgerCategories.payment[0].value);
  const [payment, setPayment] = useState<"paid" | "credit">("paid");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function changeType(next: string) {
    const t = next as TransactionType;
    setType(t);
    setCategory(ledgerCategories[t][0].value);
    setPayment("paid");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("type", type);
    startTransition(async () => {
      const res = await createTransaction(formData);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setError(null);
      setOpen(false);
      toast.success(successMessage[type]);
    });
  }

  const buyerRequired = type === "payment" || (type === "income" && payment === "credit");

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
          <DialogDescription>
            Amounts are in Pakistani rupees. Bird sales from a dispatch are recorded automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Tabs value={type} onValueChange={changeType}>
            <TabsList className="w-full">
              <TabsTrigger value="payment">Payment received</TabsTrigger>
              <TabsTrigger value="expense">Expense</TabsTrigger>
              <TabsTrigger value="income">Other income</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid grid-cols-2 gap-4">
            <Field id="category" label="Category" className={type === "income" ? undefined : "col-span-2"}>
              <Select key={type} name="category" required value={category} onValueChange={setCategory}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {ledgerCategories[type].map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {type === "income" && (
              <Field id="payment" label="Payment">
                <Select name="payment" value={payment} onValueChange={(v) => setPayment(v as "paid" | "credit")}>
                  <SelectTrigger id="payment" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="paid">Paid now</SelectItem>
                    <SelectItem value="credit">On credit</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          </div>

          {type !== "expense" && (
            <Field
              id="buyer_name"
              label="Buyer"
              hint={type === "payment" ? "Reduces what this buyer owes" : buyerRequired ? "Added to what this buyer owes" : undefined}
            >
              <Input id="buyer_name" name="buyer_name" placeholder="Al-Madina Traders" autoComplete="off" required={buyerRequired} />
            </Field>
          )}

          {type !== "payment" && (
            <Field id="flock_id" label="Batch" hint="Counts toward that batch's profit">
              <Select key={type} name="flock_id" defaultValue="none">
                <SelectTrigger id="flock_id" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="none">Whole farm, no batch</SelectItem>
                  {flocks.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.batch_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}

          <Field id="amount" label="Amount">
            <UnitInput id="amount" name="amount" type="number" min={1} step={0.01} required inputMode="decimal" prefix="Rs." placeholder="50000" />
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
