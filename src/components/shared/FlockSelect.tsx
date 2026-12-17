"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { flockAgeDays } from "@/lib/format";

export type FlockOption = {
  id: string;
  batch_name: string;
  flock_type?: "broiler" | "layer";
  arrival_date?: string;
  current_count?: number;
  feed_bag_kg?: number;
};

export function FlockSelect({
  id,
  flocks,
  value,
  onValueChange,
}: {
  id: string;
  flocks: FlockOption[];
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Select name="flock_id" required value={value} onValueChange={onValueChange} disabled={flocks.length === 0}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={flocks.length === 0 ? "No active flocks" : "Choose a flock"} />
      </SelectTrigger>
      <SelectContent position="popper">
        {flocks.map((flock) => (
          <SelectItem key={flock.id} value={flock.id}>
            {flock.batch_name}
            {flock.arrival_date && (
              <span className="font-mono text-xs text-muted-foreground">D{flockAgeDays(flock.arrival_date)}</span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
