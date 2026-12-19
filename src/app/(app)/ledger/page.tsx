import TransactionModal from "@/components/ledger/TransactionModal";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getBuyersLedger, getTransactions } from "@/app/actions/ledger";
import { getActiveFlocks } from "@/app/actions/flocks";
import { categoryLabel } from "@/lib/ledger";
import { cn } from "@/lib/utils";
import { formatDate, formatPKR, formatTime } from "@/lib/format";

export default async function LedgerPage() {
  const [buyers, transactions, flocks] = await Promise.all([getBuyersLedger(), getTransactions(), getActiveFlocks()]);
  const owed = buyers.reduce((sum, b) => sum + Math.max(0, b.balance), 0);
  const buyersOwing = buyers.filter((b) => b.balance > 0).length;
  const totals = buyers.reduce(
    (t, b) => ({ credit: t.credit + b.totalCredit, paid: t.paid + b.totalPaid, balance: t.balance + b.balance }),
    { credit: 0, paid: 0, balance: 0 }
  );

  return (
    <>
      <PageHeader
        title="Ledger"
        meta={
          buyersOwing === 0
            ? "No buyer owes money right now"
            : `${formatPKR(owed)} outstanding from ${buyersOwing} ${buyersOwing === 1 ? "buyer" : "buyers"}`
        }
        action={<TransactionModal flocks={flocks} />}
      />

      <div className="flex flex-col gap-6">
        <Panel>
          <PanelHeader title="Buyer balances" aside="Credit sales less payments received" />
          {buyers.length === 0 ? (
            <p className="border-t border-border px-5 py-8 text-sm text-subtle">
              No buyer accounts yet. A buyer appears here after their first credit sale or payment.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 sm:pl-5">Buyer</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Credit</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Paid</TableHead>
                  <TableHead className="pr-4 text-right sm:pr-5">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buyers.map((buyer) => (
                  <TableRow key={buyer.name}>
                    <TableCell className="pl-4 font-medium whitespace-normal sm:pl-5">{buyer.name}</TableCell>
                    <TableCell className="hidden text-right font-mono text-subtle sm:table-cell">{formatPKR(buyer.totalCredit)}</TableCell>
                    <TableCell className="hidden text-right font-mono text-subtle sm:table-cell">{formatPKR(buyer.totalPaid)}</TableCell>
                    <TableCell className="pr-4 text-right sm:pr-5">
                      {buyer.balance > 0 ? (
                        <span className="font-mono font-medium text-loss">{formatPKR(buyer.balance)}</span>
                      ) : buyer.balance < 0 ? (
                        <span className="text-sm text-subtle">
                          Advance <span className="font-mono">{formatPKR(-buyer.balance)}</span>
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Cleared</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {buyers.length > 1 && (
                <TableFooter className="bg-transparent">
                  <TableRow className="border-t-2 border-foreground/80 hover:bg-transparent">
                    <TableCell className="pl-4 font-medium sm:pl-5">Total</TableCell>
                    <TableCell className="hidden text-right font-mono sm:table-cell">{formatPKR(totals.credit)}</TableCell>
                    <TableCell className="hidden text-right font-mono sm:table-cell">{formatPKR(totals.paid)}</TableCell>
                    <TableCell className="pr-4 text-right font-mono sm:pr-5">{formatPKR(totals.balance)}</TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Transactions" aside="Latest 50" />
          {transactions.length === 0 ? (
            <p className="border-t border-border px-5 py-8 text-sm text-subtle">
              Nothing recorded yet. Sales come in from dispatches; use Add entry for payments and expenses.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="hidden pl-5 sm:table-cell">Date</TableHead>
                  <TableHead className="pl-4 sm:pl-4">Entry</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="pr-4 text-right sm:pr-5">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => {
                  const isIncome = txn.type === "income";
                  const isPayment = txn.type === "payment";
                  const onCredit = isIncome && txn.payment_status !== "paid";
                  const category = `${categoryLabel(txn.category)}${onCredit ? ", on credit" : ""}`;
                  const title = txn.buyer_name || txn.notes || category;
                  const detail = txn.buyer_name ? txn.notes : null;
                  return (
                    <TableRow key={txn.id}>
                      <TableCell className="hidden pl-5 align-top sm:table-cell">
                        <p>{formatDate(txn.created_at)}</p>
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">{formatTime(txn.created_at)}</p>
                      </TableCell>
                      <TableCell className="pl-4 align-top whitespace-normal sm:max-w-64">
                        <p className="font-medium">{title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground md:hidden">
                          <span className="sm:hidden">{formatDate(txn.created_at)}, </span>
                          {category}
                        </p>
                        {detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{detail}</p>}
                      </TableCell>
                      <TableCell className="hidden align-top text-subtle md:table-cell">{category}</TableCell>
                      <TableCell
                        className={cn(
                          "pr-4 text-right align-top font-mono sm:pr-5",
                          isIncome ? "text-gain" : isPayment ? "text-subtle" : "text-foreground"
                        )}
                      >
                        {isIncome ? "+" : isPayment ? "" : "-"}
                        {formatPKR(txn.amount)}
                        {isPayment && <p className="mt-0.5 font-sans text-xs text-muted-foreground">received</p>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Panel>
      </div>
    </>
  );
}
