"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createDailyLog } from "@/app/actions/logs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Panel } from "@/components/shared/Panel";
import { Field, FieldGroup } from "@/components/shared/Field";
import { UnitInput } from "@/components/shared/UnitInput";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { FlockSelect, type FlockOption } from "@/components/shared/FlockSelect";

export default function DailyLogForm({ flocks }: { flocks: FlockOption[] }) {
  const [flockId, setFlockId] = useState(flocks.length === 1 ? flocks[0].id : "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const flock = flocks.find((f) => f.id === flockId);
  const isLayer = flock?.flock_type === "layer";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const res = await createDailyLog(formData);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setError(null);
      form.reset();
      toast.success(`Log saved for ${flock?.batch_name ?? "flock"}`);
    });
  }

  return (
    <Panel className="max-w-2xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-5 md:p-6">
        <FieldGroup title="Flock">
          <Field id="flock_id" label="Batch">
            <FlockSelect id="flock_id" flocks={flocks} value={flockId} onValueChange={setFlockId} />
          </Field>
        </FieldGroup>

        <FieldGroup title="Today's counts">
          <div className="grid grid-cols-2 gap-4">
            <Field id="mortality_count" label="Mortality">
              <UnitInput
                id="mortality_count"
                name="mortality_count"
                type="number"
                min={0}
                max={flock?.current_count}
                defaultValue={0}
                required
                inputMode="numeric"
                unit="birds"
              />
            </Field>
            <Field id="feed_bags_consumed" label="Feed used" hint={flock?.feed_bag_kg ? `1 bag = ${flock.feed_bag_kg} kg` : undefined}>
              <UnitInput id="feed_bags_consumed" name="feed_bags_consumed" type="number" min={0} step={0.5} defaultValue={0} required unit="bags" />
            </Field>
            <Field id="average_weight_kg" label="Sample weight" hint="Average of the birds weighed">
              <UnitInput id="average_weight_kg" name="average_weight_kg" type="number" min={0.01} max={10} step={0.01} placeholder="1.25" unit="kg" />
            </Field>
            {isLayer ? (
              <Field id="eggs_collected" label="Eggs collected">
                <UnitInput id="eggs_collected" name="eggs_collected" type="number" min={0} defaultValue={0} inputMode="numeric" unit="eggs" />
              </Field>
            ) : (
              <input type="hidden" name="eggs_collected" value={0} />
            )}
          </div>
        </FieldGroup>

        <FieldGroup title="Health">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="medicine_name" label="Medicine or vaccine">
              <Input id="medicine_name" name="medicine_name" placeholder="ND + IB" autoComplete="off" />
            </Field>
            <Field id="medicine_quantity" label="Dose">
              <Input id="medicine_quantity" name="medicine_quantity" placeholder="500 doses in water" autoComplete="off" />
            </Field>
          </div>
        </FieldGroup>

        <FieldGroup title="Notes">
          <Field id="notes" label="Shed conditions, incidents">
            <Textarea id="notes" name="notes" rows={3} placeholder="Temperature, ventilation, anything unusual" />
          </Field>
        </FieldGroup>

        {error && <p className="text-sm text-loss" role="alert">{error}</p>}

        <SubmitButton
          size="lg"
          pending={isPending}
          pendingLabel="Saving"
          disabled={flocks.length === 0}
          className="w-full sm:w-auto sm:self-start"
        >
          Save log
        </SubmitButton>
      </form>
    </Panel>
  );
}
