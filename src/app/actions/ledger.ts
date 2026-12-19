"use server";

import { revalidatePath } from "next/cache";
import { FormError, handleForm, readChoice, readNumber, readText } from "@/lib/form";
import { getSession, requireOwner } from "@/lib/session";
import { buyerKey, ledgerCategories } from "@/lib/ledger";
import type { Transaction, TransactionType } from "@/lib/types";

const TYPES = ["income", "expense", "payment"] as const satisfies readonly TransactionType[];

export async function createTransaction(formData: FormData) {
  return handleForm(async () => {
    const { supabase } = await requireOwner();

    const type = readChoice(formData, "type", "Entry type", TYPES);
    const category = readChoice(
      formData,
      "category",
      "Category",
      ledgerCategories[type].map((c) => c.value)
    );
    const amount = readNumber(formData, "amount", "Amount", { required: true, min: 1 });
    const buyer_name = readText(formData, "buyer_name", "Buyer")?.replace(/\s+/g, " ") ?? null;
    const flockValue = readText(formData, "flock_id", "Batch");
    const flock_id = flockValue && flockValue !== "none" ? flockValue : null;
    const onCredit = type === "income" && formData.get("payment") === "credit";

    if (type === "payment" && !buyer_name) throw new FormError("Buyer is required for a payment");
    if (onCredit && !buyer_name) throw new FormError("Buyer is required for a credit sale");

    const { error } = await supabase.from("transactions").insert({
      type,
      category,
      amount,
      buyer_name,
      // Payments settle debt; they are not tied to a batch's profit.
      flock_id: type === "payment" ? null : flock_id,
      payment_status: onCredit ? "pending" : "paid",
      notes: readText(formData, "notes", "Notes"),
    });
    if (error) throw new FormError(error.message);

    revalidatePath("/ledger");
    revalidatePath("/dashboard");
    revalidatePath("/flocks");
    return { success: true as const };
  });
}

export type BuyerBalance = { name: string; totalCredit: number; totalPaid: number; balance: number };

/** Per buyer: sales made on credit less payments received. A negative balance is an advance. */
export async function getBuyersLedger(): Promise<BuyerBalance[]> {
  const { supabase, role } = await getSession();
  if (role !== "owner") return [];

  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount, buyer_name, payment_status")
    .not("buyer_name", "is", null);
  if (error || !data) return [];

  const accounts = new Map<string, BuyerBalance>();
  for (const txn of data as Pick<Transaction, "type" | "amount" | "buyer_name" | "payment_status">[]) {
    if (!txn.buyer_name?.trim()) continue;
    const key = buyerKey(txn.buyer_name);
    const account = accounts.get(key) ?? { name: txn.buyer_name.trim(), totalCredit: 0, totalPaid: 0, balance: 0 };
    if (txn.type === "income" && txn.payment_status !== "paid") account.totalCredit += Number(txn.amount);
    if (txn.type === "payment") account.totalPaid += Number(txn.amount);
    accounts.set(key, account);
  }

  return [...accounts.values()]
    .filter((a) => a.totalCredit > 0 || a.totalPaid > 0)
    .map((a) => ({ ...a, balance: a.totalCredit - a.totalPaid }))
    .sort((a, b) => b.balance - a.balance);
}

export async function getTransactions(): Promise<Transaction[]> {
  const { supabase, role } = await getSession();
  if (role !== "owner") return [];

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return [];
  return data as Transaction[];
}
