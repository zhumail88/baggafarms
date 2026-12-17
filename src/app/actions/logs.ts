"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { FormError, handleForm, readNumber, readText } from "@/lib/form";
import { todayISO } from "@/lib/format";

export async function createDailyLog(formData: FormData) {
  return handleForm(async () => {
    const flock_id = readText(formData, "flock_id", "Batch", true);
    const mortality = readNumber(formData, "mortality_count", "Mortality", { required: true, integer: true, min: 0 });
    const feedBags = readNumber(formData, "feed_bags_consumed", "Feed used", { required: true, min: 0, max: 999 });
    const averageWeight = readNumber(formData, "average_weight_kg", "Sample weight", { min: 0.01, max: 10 });
    const eggs = readNumber(formData, "eggs_collected", "Eggs collected", { integer: true, min: 0 }) ?? 0;

    const supabase = await createClient();
    // One database call so the log and the bird count can never disagree,
    // and two people logging at once cannot overwrite each other's deduction.
    const { error } = await supabase.rpc("record_daily_log", {
      p_flock_id: flock_id,
      // Farm-time date: the database default (UTC) would file early-morning logs under yesterday.
      p_log_date: todayISO(),
      p_mortality: mortality,
      p_feed_bags: feedBags,
      p_average_weight_kg: averageWeight,
      p_eggs: eggs,
      p_notes: readText(formData, "notes", "Notes"),
      p_medicine_name: readText(formData, "medicine_name", "Medicine"),
      p_medicine_quantity: readText(formData, "medicine_quantity", "Dose"),
    });
    if (error) throw new FormError(error.message);

    revalidatePath("/logs");
    revalidatePath("/flocks");
    revalidatePath("/dashboard");
    return { success: true as const };
  });
}
