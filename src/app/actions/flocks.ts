"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { handleForm, readChoice, readDate, readNumber, readText, FormError } from "@/lib/form";
import { getSession, requireOwner } from "@/lib/session";
import { todayISO } from "@/lib/format";
import { computeFlockStats, type FlockStats } from "@/lib/metrics";
import type { DailyLog, Dispatch, Flock, FlockStatus } from "@/lib/types";

export async function createFlock(formData: FormData) {
  return handleForm(async () => {
    const batch_name = readText(formData, "batch_name", "Batch name", true);
    const flock_type = readChoice(formData, "flock_type", "Type", ["broiler", "layer"] as const);
    const initial_count = readNumber(formData, "initial_count", "Birds placed", { required: true, integer: true, min: 1 });
    const arrival_date = readDate(formData, "arrival_date", "Arrival date");
    if (arrival_date > todayISO()) throw new FormError("Arrival date cannot be in the future");
    const feed_bag_kg = readNumber(formData, "feed_bag_kg", "Bag size", { required: true, min: 1, max: 100 });
    const chickGrams = readNumber(formData, "chick_weight_g", "Chick weight", { min: 0, max: 200 });

    const supabase = await createClient();
    const { error } = await supabase.from("flocks").insert({
      batch_name,
      flock_type,
      initial_count,
      current_count: initial_count,
      arrival_date,
      feed_bag_kg,
      chick_weight_kg: chickGrams === null ? 0.04 : chickGrams / 1000,
      status: "active",
    });
    if (error) throw new FormError(error.message);

    revalidatePath("/flocks");
    revalidatePath("/dashboard");
    return { success: true as const };
  });
}

export async function closeFlock(flockId: string) {
  return handleForm(async () => {
    const { supabase } = await requireOwner();
    const { data, error } = await supabase
      .from("flocks")
      .update({ status: "closed", closed_at: todayISO() })
      .eq("id", flockId)
      .eq("status", "active")
      .select("id");
    if (error) throw new FormError(error.message);
    if (!data?.length) throw new FormError("This batch is already closed");

    revalidatePath("/flocks");
    revalidatePath("/dashboard");
    revalidatePath("/logs");
    revalidatePath("/dispatch");
    return { success: true as const };
  });
}

export async function getActiveFlocks(): Promise<Flock[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("flocks")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching active flocks:", error);
    return [];
  }
  return (data ?? []) as Flock[];
}

export type FlockWithStats = Flock & {
  stats: FlockStats;
  /** Income less expenses booked against this batch. Null for workers. */
  pnl: { revenue: number; expenses: number; net: number } | null;
};

/** Flocks with mortality, FCR and (for the owner) batch P&L worked out from logs, dispatches and the ledger. */
export async function getFlocksWithStats(status: FlockStatus, limit = 50): Promise<FlockWithStats[]> {
  const { supabase, role } = await getSession();
  const { data: flockRows, error } = await supabase
    .from("flocks")
    .select("*")
    .eq("status", status)
    .order(status === "active" ? "created_at" : "closed_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("Error fetching flocks:", error);
    return [];
  }
  const flocks = (flockRows ?? []) as Flock[];
  if (flocks.length === 0) return [];
  const ids = flocks.map((f) => f.id);

  const [logsRes, dispatchesRes, txnsRes] = await Promise.all([
    supabase
      .from("daily_logs")
      .select("flock_id, log_date, created_at, mortality_count, feed_kg, average_weight_kg")
      .in("flock_id", ids),
    supabase.from("dispatches").select("flock_id, dispatch_time, birds_loaded, net_weight_kg").in("flock_id", ids),
    role === "owner"
      ? supabase.from("transactions").select("flock_id, type, amount").in("flock_id", ids)
      : Promise.resolve({ data: null, error: null }),
  ]);
  for (const res of [logsRes, dispatchesRes, txnsRes]) {
    if (res.error) console.error("Error fetching flock metrics:", res.error);
  }

  const logs = (logsRes.data ?? []) as DailyLog[];
  const dispatches = (dispatchesRes.data ?? []) as Dispatch[];
  const txns = (txnsRes.data ?? []) as { flock_id: string; type: string; amount: number }[];

  return flocks.map((flock) => {
    let pnl: FlockWithStats["pnl"] = null;
    if (role === "owner") {
      const own = txns.filter((t) => t.flock_id === flock.id);
      const revenue = own.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
      const expenses = own.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
      pnl = { revenue, expenses, net: revenue - expenses };
    }
    return { ...flock, stats: computeFlockStats(flock, logs, dispatches), pnl };
  });
}
