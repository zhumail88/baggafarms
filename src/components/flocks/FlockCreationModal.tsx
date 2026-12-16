"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createFlock } from "@/app/actions/flocks";
import { todayISO } from "@/lib/format";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "@/components/shared/Field";
import { UnitInput } from "@/components/shared/UnitInput";
import { SubmitButton } from "@/components/shared/SubmitButton";

export default function FlockCreationModal() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const res = await createFlock(formData);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setError(null);
      setOpen(false);
      toast.success(`Batch ${formData.get("batch_name")} added`);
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
          Add batch
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add batch</DialogTitle>
          <DialogDescription>Record the chicks placed in a shed. Age is counted from the arrival date.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field id="batch_name" label="Batch name">
            <Input id="batch_name" name="batch_name" required placeholder="Shed 2, December" autoComplete="off" />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field id="flock_type" label="Type">
              <Select name="flock_type" defaultValue="broiler">
                <SelectTrigger id="flock_type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="broiler">Broiler</SelectItem>
                  <SelectItem value="layer">Layer</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field id="initial_count" label="Birds placed">
              <UnitInput id="initial_count" name="initial_count" type="number" min={1} required inputMode="numeric" unit="birds" />
            </Field>
          </div>

          <Field id="arrival_date" label="Arrival date">
            <Input id="arrival_date" name="arrival_date" type="date" required defaultValue={todayISO()} max={todayISO()} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field id="feed_bag_kg" label="Feed bag size" hint="Used to turn bags into kg">
              <UnitInput id="feed_bag_kg" name="feed_bag_kg" type="number" min={1} max={100} step={0.5} defaultValue={50} required unit="kg" />
            </Field>
            <Field id="chick_weight_g" label="Chick weight" hint="Average on arrival">
              <UnitInput id="chick_weight_g" name="chick_weight_g" type="number" min={0} max={200} defaultValue={40} inputMode="numeric" unit="g" />
            </Field>
          </div>

          {error && <p className="text-sm text-loss" role="alert">{error}</p>}

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <SubmitButton pending={isPending} pendingLabel="Adding">
              Add batch
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
