import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { Logo } from "@/components/brand/Logo";

export type DeliveryNoteData = {
  id: string;
  issuedAt: string;
  batchName: string;
  buyerName: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  birdsLoaded: number;
  cratesCount: number | null;
  grossWeightKg: number | null;
  netWeightKg: number;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-dashed border-input py-3">
      <dt className="text-sm text-subtle">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

/** Printable slip the driver carries to the buyer. */
export function DeliveryNote({ note }: { note: DeliveryNoteData }) {
  return (
    <article className="w-full max-w-md rounded-xl border border-border bg-card px-6 pt-6 pb-8 shadow-[0_1px_2px_rgb(20_22_20/0.04),0_8px_24px_-12px_rgb(20_22_20/0.12)] print:max-w-none print:rounded-none print:border-0 print:shadow-none">
      <header className="flex items-start justify-between gap-4 border-b-2 border-foreground pb-4">
        <div>
          <Logo className="text-base" markClassName="size-6 print:[print-color-adjust:exact]" />
          <p className="mt-1 text-sm text-subtle">Delivery note</p>
        </div>
        <div className="text-right font-mono text-xs leading-5 text-subtle">
          <p className="text-foreground">No. {note.id.slice(0, 8).toUpperCase()}</p>
          <p>{formatDate(note.issuedAt)}</p>
          <p>{formatTime(note.issuedAt)}</p>
        </div>
      </header>

      <div className="flex items-end justify-between gap-4 py-5">
        <div>
          <p className="text-xs text-muted-foreground">Vehicle</p>
          <p className="mt-2 inline-block rounded-md border-2 border-foreground px-3 py-1 font-mono text-xl font-medium tracking-wider uppercase">
            {note.vehicleNumber}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Birds loaded</p>
          <p className="mt-2 font-mono text-3xl font-medium tracking-tight">{formatNumber(note.birdsLoaded)}</p>
        </div>
      </div>

      <dl className="border-t border-dashed border-input">
        <Row label="To">{note.buyerName}</Row>
        <Row label="From batch">{note.batchName}</Row>
        <Row label="Driver">{note.driverName}</Row>
        {note.driverPhone && (
          <Row label="Driver phone">
            <span className="font-mono">{note.driverPhone}</span>
          </Row>
        )}
        {note.cratesCount != null && (
          <Row label="Crates">
            <span className="font-mono">{formatNumber(note.cratesCount)}</span>
          </Row>
        )}
        {note.grossWeightKg != null && (
          <Row label="Gross weight">
            <span className="font-mono">{formatNumber(note.grossWeightKg, 1)} kg</span>
          </Row>
        )}
        <Row label="Net weight">
          <span className="font-mono">{formatNumber(note.netWeightKg, 1)} kg</span>
        </Row>
      </dl>

      <footer className="mt-12 grid grid-cols-2 gap-8">
        <div className="border-t border-foreground pt-2 text-xs text-subtle">Driver signature</div>
        <div className="border-t border-foreground pt-2 text-xs text-subtle">Received by</div>
      </footer>
    </article>
  );
}
