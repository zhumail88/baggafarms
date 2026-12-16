"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { closeFlock } from "@/app/actions/flocks";
import { Button } from "@/components/ui/button";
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
import { SubmitButton } from "@/components/shared/SubmitButton";
import { formatNumber } from "@/lib/format";

export function CloseFlockButton({
  flockId,
  batchName,
  liveBirds,
}: {
  flockId: string;
  batchName: string;
  liveBirds: number;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const res = await closeFlock(flockId);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setOpen(false);
      toast.success(`${batchName} closed`);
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
        <Button variant="outline" size="sm">
          Close
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close {batchName}?</DialogTitle>
          <DialogDescription>
            A closed batch is locked: no more daily logs or dispatches. Its final mortality, FCR and profit move to
            Closed batches.
          </DialogDescription>
        </DialogHeader>
        {liveBirds > 0 && (
          <p className="text-sm text-warn">
            {formatNumber(liveBirds)} birds are still recorded as live. Dispatch or log them first if they have left the
            shed.
          </p>
        )}
        {error && <p className="text-sm text-loss" role="alert">{error}</p>}
        <DialogFooter className="mt-2">
          <DialogClose asChild>
            <Button type="button" variant="outline">Cancel</Button>
          </DialogClose>
          <SubmitButton type="button" onClick={confirm} pending={isPending} pendingLabel="Closing">
            Close batch
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
