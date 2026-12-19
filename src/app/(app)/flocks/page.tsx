import FlockCreationModal from "@/components/flocks/FlockCreationModal";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { DayTag } from "@/components/shared/DayTag";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getActiveFlocks } from "@/app/actions/flocks";
import { cn } from "@/lib/utils";
import { formatDate, formatNumber, lossPercent, mortalityTone } from "@/lib/format";

type Flock = {
  id: string;
  batch_name: string;
  flock_type: "broiler" | "layer";
  initial_count: number;
  current_count: number;
  arrival_date: string;
};

const typeLabel = { broiler: "Broiler", layer: "Layer" } as const;

export default async function FlocksPage() {
  const flocks = (await getActiveFlocks()) as Flock[];
  const liveBirds = flocks.reduce((sum, f) => sum + f.current_count, 0);

  return (
    <>
      <PageHeader
        title="Flocks"
        meta={
          flocks.length === 0
            ? "No active batches"
            : `${flocks.length} active ${flocks.length === 1 ? "batch" : "batches"}, ${formatNumber(liveBirds)} live birds`
        }
        action={<FlockCreationModal />}
      />

      {flocks.length === 0 ? (
        <Panel className="px-6 py-12">
          <p className="text-[0.9375rem] font-medium">No active flocks</p>
          <p className="mt-1 text-sm text-subtle">Add a batch when the chicks arrive. Its age and losses are tracked from that day.</p>
        </Panel>
      ) : (
        <Panel>
          {/* Desktop: ledger table */}
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Batch</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Live</TableHead>
                <TableHead className="text-right">Placed</TableHead>
                <TableHead className="text-right">Mortality</TableHead>
                <TableHead className="pr-5">Arrived</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flocks.map((flock) => {
                const loss = lossPercent(flock.initial_count, flock.current_count);
                return (
                  <TableRow key={flock.id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-medium">{flock.batch_name}</span>
                        <DayTag arrivalDate={flock.arrival_date} />
                      </div>
                    </TableCell>
                    <TableCell className="text-subtle">{typeLabel[flock.flock_type] ?? flock.flock_type}</TableCell>
                    <TableCell className="text-right font-mono">{formatNumber(flock.current_count)}</TableCell>
                    <TableCell className="text-right font-mono text-subtle">{formatNumber(flock.initial_count)}</TableCell>
                    <TableCell className={cn("text-right font-mono", mortalityTone(loss))}>{loss.toFixed(1)}%</TableCell>
                    <TableCell className="pr-5 text-subtle">{formatDate(flock.arrival_date)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Mobile: stacked rows */}
          <ul className="divide-y divide-border md:hidden">
            {flocks.map((flock) => {
              const loss = lossPercent(flock.initial_count, flock.current_count);
              return (
                <li key={flock.id} className="flex items-start justify-between gap-4 px-4 py-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{flock.batch_name}</span>
                      <DayTag arrivalDate={flock.arrival_date} />
                    </div>
                    <p className="mt-1 text-sm text-subtle">
                      {typeLabel[flock.flock_type] ?? flock.flock_type}, arrived {formatDate(flock.arrival_date)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-base font-medium">{formatNumber(flock.current_count)}</p>
                    <p className={cn("mt-1 font-mono text-xs", loss >= 3 ? mortalityTone(loss) : "text-muted-foreground")}>
                      {loss.toFixed(1)}% lost
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </>
  );
}
