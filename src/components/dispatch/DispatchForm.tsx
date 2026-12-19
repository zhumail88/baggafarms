"use client";

import { useState, useTransition } from "react";
import { Printer } from "lucide-react";
import { createDispatch } from "@/app/actions/dispatch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Panel } from "@/components/shared/Panel";
import { Field, FieldGroup } from "@/components/shared/Field";
import { UnitInput } from "@/components/shared/UnitInput";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { FlockSelect, type FlockOption } from "@/components/shared/FlockSelect";
import { formatNumber, formatPKR } from "@/lib/format";
import { DeliveryNote, type DeliveryNoteData } from "./DeliveryNote";

function optionalNumber(value: FormDataEntryValue | null) {
  return value ? Number(value) : null;
}

export default function DispatchForm({ flocks }: { flocks: FlockOption[] }) {
  const [flockId, setFlockId] = useState(flocks.length === 1 ? flocks[0].id : "");
  const [note, setNote] = useState<DeliveryNoteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [netWeight, setNetWeight] = useState("");
  const [rate, setRate] = useState("");

  const flock = flocks.find((f) => f.id === flockId);
  const saleAmount = Number(netWeight) * Number(rate);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const res = await createDispatch(formData);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setError(null);
      setNetWeight("");
      setRate("");
      setNote({
        id: String(res.dispatch_id),
        issuedAt: new Date().toISOString(),
        batchName: flock?.batch_name ?? "",
        buyerName: String(formData.get("buyer_name") ?? ""),
        driverName: String(formData.get("driver_name") ?? ""),
        driverPhone: String(formData.get("driver_phone") ?? ""),
        vehicleNumber: String(formData.get("vehicle_number") ?? ""),
        birdsLoaded: Number(formData.get("birds_loaded")),
        cratesCount: optionalNumber(formData.get("crates_count")),
        grossWeightKg: optionalNumber(formData.get("gross_weight_kg")),
        netWeightKg: Number(formData.get("net_weight_kg")),
      });
    });
  }

  if (note) {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-sm text-subtle print:hidden">
          Dispatch saved. Print this note or show it to the driver before the truck leaves.
        </p>
        <DeliveryNote note={note} />
        <div className="flex flex-wrap gap-3 print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer strokeWidth={1.5} />
            Print note
          </Button>
          <Button onClick={() => setNote(null)}>New dispatch</Button>
        </div>
      </div>
    );
  }

  return (
    <Panel className="max-w-3xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-5 md:p-6">
        <FieldGroup title="Source and buyer">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field id="flock_id" label="From batch">
              <FlockSelect id="flock_id" flocks={flocks} value={flockId} onValueChange={setFlockId} />
            </Field>
            <Field id="buyer_name" label="Buyer">
              <Input id="buyer_name" name="buyer_name" required placeholder="Al-Madina Traders" autoComplete="off" />
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup title="Driver and vehicle">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field id="driver_name" label="Driver name">
              <Input id="driver_name" name="driver_name" required autoComplete="off" />
            </Field>
            <Field id="driver_phone" label="Driver phone">
              <Input id="driver_phone" name="driver_phone" type="tel" inputMode="tel" placeholder="0300 1234567" className="font-mono" />
            </Field>
            <Field id="vehicle_number" label="Vehicle number">
              <Input
                id="vehicle_number"
                name="vehicle_number"
                required
                placeholder="LES-1234"
                autoComplete="off"
                className="font-mono tracking-wide uppercase placeholder:normal-case"
              />
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup title="Load">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Field
              id="birds_loaded"
              label="Birds loaded"
              hint={flock?.current_count !== undefined ? `${formatNumber(flock.current_count)} live in batch` : undefined}
            >
              <UnitInput
                id="birds_loaded"
                name="birds_loaded"
                type="number"
                min={1}
                max={flock?.current_count}
                required
                inputMode="numeric"
                unit="birds"
              />
            </Field>
            <Field id="crates_count" label="Crates">
              <UnitInput id="crates_count" name="crates_count" type="number" min={0} inputMode="numeric" unit="crates" />
            </Field>
            <Field id="gross_weight_kg" label="Gross weight" hint="With crates">
              <UnitInput id="gross_weight_kg" name="gross_weight_kg" type="number" min={0} step={0.1} unit="kg" />
            </Field>
            <Field id="net_weight_kg" label="Net weight" hint="Birds only, as billed">
              <UnitInput
                id="net_weight_kg"
                name="net_weight_kg"
                type="number"
                min={0.1}
                step={0.1}
                required
                unit="kg"
                value={netWeight}
                onChange={(e) => setNetWeight(e.target.value)}
              />
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup title="Sale">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <Field id="rate_per_kg" label="Rate">
              <UnitInput
                id="rate_per_kg"
                name="rate_per_kg"
                type="number"
                min={1}
                step={0.01}
                required
                prefix="Rs."
                unit="/ kg"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
              />
            </Field>
            <Field id="payment" label="Payment">
              <Select name="payment" defaultValue="credit">
                <SelectTrigger id="payment" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">On credit</SelectItem>
                  <SelectItem value="cash">Paid now</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <div className="col-span-2 flex flex-col gap-2 md:col-span-1">
              <p className="text-sm text-subtle">Sale amount</p>
              <p className="flex h-9 items-center font-mono text-lg font-medium">
                {saleAmount > 0 ? formatPKR(saleAmount) : "—"}
              </p>
            </div>
          </div>
        </FieldGroup>

        {error && <p className="text-sm text-loss" role="alert">{error}</p>}

        <SubmitButton
          size="lg"
          pending={isPending}
          pendingLabel="Saving dispatch"
          disabled={flocks.length === 0}
          className="w-full sm:w-auto sm:self-start"
        >
          Save and make delivery note
        </SubmitButton>
      </form>
    </Panel>
  );
}
