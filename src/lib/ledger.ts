import type { TransactionType } from "@/lib/types";

export const ledgerCategories: Record<TransactionType, { value: string; label: string }[]> = {
  payment: [{ value: "Payment", label: "Payment from buyer" }],
  expense: [
    { value: "Feed", label: "Feed" },
    { value: "Chicks", label: "Chicks" },
    { value: "Medicine & Vaccines", label: "Medicine and vaccines" },
    { value: "Electricity", label: "Electricity" },
    { value: "Labor", label: "Labour" },
    { value: "Transport", label: "Transport" },
    { value: "Other Expense", label: "Other" },
  ],
  income: [
    { value: "Bird Sale", label: "Bird sale" },
    { value: "Egg Sale", label: "Egg sale" },
    { value: "Manure", label: "Manure" },
    { value: "Other Income", label: "Other" },
  ],
};

export function categoryLabel(category: string) {
  for (const list of Object.values(ledgerCategories)) {
    const match = list.find((c) => c.value === category);
    if (match) return match.label;
  }
  return category;
}

/** Same buyer typed with different case or spacing is one account. */
export function buyerKey(name: string) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}
