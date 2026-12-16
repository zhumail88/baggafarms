import FlockCreationModal from "@/components/flocks/FlockCreationModal";
import { CloseFlockButton } from "@/components/flocks/CloseFlockButton";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import { DayTag } from "@/components/shared/DayTag";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getFlocksWithStats, type FlockWithStats } from "@/app/actions/flocks";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { formatDate, formatNumber, formatPKR, mortalityTone } from "@/lib/format";

const typeLabel = { broiler: "Broiler", layer: "Layer" } as const;

function fcrText(flock: FlockWithStats) {
  return flock.stats.fcr ? flock.stats.fcr.fcr.toFixed(2) : "—";
}

export default async function FlocksPage() {
  const [{ role }, flocks, closed] = await Promise.all([
    getSession(),
    getFlocksWithStats("active"),
    getFlocksWithStats("closed", 12),
  ]);
  const isOwner = role === "owner";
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

      <div className="flex flex-col gap-6">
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
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Mortality</TableHead>
                  <TableHead className="text-right">FCR</TableHead>
                  <TableHead className={cn(!isOwner && "pr-5")}>Arrived</TableHead>
                  {isOwner && <TableHead className="pr-5"><span className="sr-only">Actions</span></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {flocks.map((flock) => (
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
                    <TableCell className="text-right font-mono text-subtle">{formatNumber(flock.stats.birdsSold)}</TableCell>
                    <TableCell className={cn("text-right font-mono", mortalityTone(flock.stats.mortalityPct))}>
                      {flock.stats.mortalityPct.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-right font-mono">{fcrText(flock)}</TableCell>
                    <TableCell className={cn("text-subtle", !isOwner && "pr-5")}>{formatDate(flock.arrival_date)}</TableCell>
                    {isOwner && (
                      <TableCell className="pr-5 text-right">
                        <CloseFlockButton flockId={flock.id} batchName={flock.batch_name} liveBirds={flock.current_count} />
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Mobile: stacked rows */}
            <ul className="divide-y divide-border md:hidden">
              {flocks.map((flock) => {
                const loss = flock.stats.mortalityPct;
                return (
                  <li key={flock.id} className="flex flex-col gap-3 px-4 py-4">
                    <div className="flex items-start justify-between gap-4">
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
                          {loss.toFixed(1)}% died
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-mono text-xs text-muted-foreground">
                        {formatNumber(flock.stats.birdsSold)} sold · FCR {fcrText(flock)}
                      </p>
                      {isOwner && (
                        <CloseFlockButton flockId={flock.id} batchName={flock.batch_name} liveBirds={flock.current_count} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}

        {closed.length > 0 && (
          <Panel>
            <PanelHeader title="Closed batches" aside={isOwner ? "Profit from entries booked to each batch" : undefined} />
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 sm:pl-5">Batch</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Sold</TableHead>
                  <TableHead className="text-right">Mortality</TableHead>
                  <TableHead className={cn("text-right", !isOwner && "pr-4 sm:pr-5")}>FCR</TableHead>
                  {isOwner && <TableHead className="hidden text-right md:table-cell">Revenue</TableHead>}
                  {isOwner && <TableHead className="hidden text-right md:table-cell">Expenses</TableHead>}
                  {isOwner && <TableHead className="pr-4 text-right sm:pr-5">Net</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {closed.map((flock) => (
                  <TableRow key={flock.id}>
                    <TableCell className="pl-4 sm:pl-5">
                      <p className="font-medium">{flock.batch_name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Closed {flock.closed_at ? formatDate(flock.closed_at) : "—"}
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-right font-mono text-subtle sm:table-cell">
                      {formatNumber(flock.stats.birdsSold)}
                    </TableCell>
                    <TableCell className={cn("text-right font-mono", mortalityTone(flock.stats.mortalityPct))}>
                      {flock.stats.mortalityPct.toFixed(1)}%
                    </TableCell>
                    <TableCell className={cn("text-right font-mono", !isOwner && "pr-4 sm:pr-5")}>{fcrText(flock)}</TableCell>
                    {flock.pnl && (
                      <>
                        <TableCell className="hidden text-right font-mono text-subtle md:table-cell">{formatPKR(flock.pnl.revenue)}</TableCell>
                        <TableCell className="hidden text-right font-mono text-subtle md:table-cell">{formatPKR(flock.pnl.expenses)}</TableCell>
                        <TableCell className={cn("pr-4 text-right font-mono font-medium sm:pr-5", flock.pnl.net >= 0 ? "text-primary" : "text-loss")}>
                          {formatPKR(flock.pnl.net)}
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        )}
      </div>
    </>
  );
}
