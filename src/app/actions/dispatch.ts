"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { FormError, handleForm, readChoice, readNumber, readText } from "@/lib/form";

export async function createDispatch(formData: FormData) {
  return handleForm(async () => {
    const flock_id = readText(formData, "flock_id", "Batch", true);
    const buyer_name = readText(formData, "buyer_name", "Buyer", true);
    const birds_loaded = readNumber(formData, "birds_loaded", "Birds loaded", { required: true, integer: true, min: 1 });
    const crates_count = readNumber(formData, "crates_count", "Crates", { integer: true, min: 0 });
    const gross_weight_kg = readNumber(formData, "gross_weight_kg", "Gross weight", { min: 0 });
    const net_weight_kg = readNumber(formData, "net_weight_kg", "Net weight", { required: true, min: 0.1 });
    const rate_per_kg = readNumber(formData, "rate_per_kg", "Rate", { required: true, min: 1 });
    const payment = readChoice(formData, "payment", "Payment", ["credit", "cash"] as const);
    if (gross_weight_kg !== null && net_weight_kg > gross_weight_kg) {
      throw new FormError("Net weight cannot be more than gross weight");
    }

    const supabase = await createClient();
    // Saves the dispatch, takes the birds off the batch and books the sale
    // against the buyer in one database transaction.
    const { data, error } = await supabase.rpc("record_dispatch", {
      p_flock_id: flock_id,
      p_driver_name: readText(formData, "driver_name", "Driver name", true),
      p_driver_phone: readText(formData, "driver_phone", "Driver phone"),
      p_vehicle_number: readText(formData, "vehicle_number", "Vehicle number", true).toUpperCase(),
      p_birds_loaded: birds_loaded,
      p_crates_count: crates_count,
      p_gross_weight_kg: gross_weight_kg,
      p_net_weight_kg: net_weight_kg,
      p_rate_per_kg: rate_per_kg,
      p_buyer_name: buyer_name,
      p_on_credit: payment === "credit",
    });
    if (error) throw new FormError(error.message);

    revalidatePath("/dispatch");
    revalidatePath("/flocks");
    revalidatePath("/ledger");
    revalidatePath("/dashboard");
    return { success: true as const, dispatch_id: String(data) };
  });
}
