"use server";

import { getSession } from "@/lib/session";
import { combinedFcr } from "@/lib/metrics";
import { getFlocksWithStats } from "./flocks";

/** At most this many flocks get a line on the FCR chart, newest first. */
const CHART_SERIES = 3;

export type FcrSeries = { id: string; name: string };
export type FcrChartRow = { age: number } & Record<string, number>;

export async function getDashboardMetrics() {
  const { supabase, role } = await getSession();
  const flocks = await getFlocksWithStats("active");

  const activeBirds = flocks.reduce((sum, f) => sum + f.current_count, 0);
  const placedBirds = flocks.reduce((sum, f) => sum + f.initial_count, 0);
  const deaths = flocks.reduce((sum, f) => sum + f.stats.deaths, 0);
  const birdsSold = flocks.reduce((sum, f) => sum + f.stats.birdsSold, 0);
  const mortalityRate = placedBirds > 0 ? (deaths / placedBirds) * 100 : 0;

  const broilers = flocks.filter((f) => f.flock_type === "broiler");
  const currentFCR = combinedFcr(broilers.map((f) => f.stats));

  const charted = broilers.filter((f) => f.stats.fcrCurve.length > 0).slice(0, CHART_SERIES);
  const fcrSeries: FcrSeries[] = charted.map((f) => ({ id: f.id, name: f.batch_name }));
  const rows = new Map<number, FcrChartRow>();
  for (const flock of charted) {
    for (const point of flock.stats.fcrCurve) {
      const row = rows.get(point.age) ?? ({ age: point.age } as FcrChartRow);
      row[flock.id] = Number(point.fcr.toFixed(3));
      rows.set(point.age, row);
    }
  }
  const fcrChart = [...rows.values()].sort((a, b) => a.age - b.age);

  // Profit is owner-only, like the rest of the money figures.
  let pnl: number | null = null;
  if (role === "owner") {
    const { data: txns } = await supabase.from("transactions").select("type, amount").in("type", ["income", "expense"]);
    pnl = (txns ?? []).reduce((sum, t) => sum + (t.type === "income" ? 1 : -1) * Number(t.amount), 0);
  }

  return {
    activeBirds,
    placedBirds,
    deaths,
    birdsSold,
    mortalityRate,
    currentFCR,
    hasBroilers: broilers.length > 0,
    pnl,
    fcrSeries,
    fcrChart,
  };
}

export type DashboardMetrics = Awaited<ReturnType<typeof getDashboardMetrics>>;
