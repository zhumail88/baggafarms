import type { DailyLog, Dispatch, Flock } from "@/lib/types";

const TIME_ZONE = "Asia/Karachi";

/** Calendar date (YYYY-MM-DD) of a timestamp, in farm time. */
function farmDate(timestamp: string) {
  return new Date(timestamp).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 86_400_000);
}

export type FcrPoint = {
  /** Flock age in days on the weighing date. */
  age: number;
  date: string;
  fcr: number;
  feedKg: number;
  gainKg: number;
};

export type FlockStats = {
  deaths: number;
  birdsSold: number;
  feedKg: number;
  /** Deaths only, as a share of birds placed. Sold birds are not losses. */
  mortalityPct: number;
  latestWeightKg: number | null;
  /** FCR as of the latest weighing, or null when it cannot be worked out (layers, no weights yet). */
  fcr: FcrPoint | null;
  fcrCurve: FcrPoint[];
};

/**
 * FCR = feed eaten (kg) / weight gained (kg), where weight gained is
 * live birds x sample weight + weight already sold - weight of chicks placed.
 * Feed and birds are counted up to each weighing date, so feed logged after
 * the last weighing does not inflate the ratio.
 */
export function computeFlockStats(flock: Flock, logs: DailyLog[], dispatches: Dispatch[]): FlockStats {
  const ownLogs = logs
    .filter((l) => l.flock_id === flock.id)
    .sort((a, b) => a.log_date.localeCompare(b.log_date) || a.created_at.localeCompare(b.created_at));
  const ownDispatches = dispatches
    .filter((d) => d.flock_id === flock.id)
    .map((d) => ({ ...d, date: farmDate(d.dispatch_time) }));

  const deaths = ownLogs.reduce((sum, l) => sum + (l.mortality_count ?? 0), 0);
  const birdsSold = ownDispatches.reduce((sum, d) => sum + d.birds_loaded, 0);
  const feedKg = ownLogs.reduce((sum, l) => sum + Number(l.feed_kg ?? 0), 0);
  const mortalityPct = flock.initial_count > 0 ? (deaths / flock.initial_count) * 100 : 0;

  const byDate = new Map<string, FcrPoint>();
  let latestWeightKg: number | null = null;
  let cumFeed = 0;
  let cumDeaths = 0;

  for (const log of ownLogs) {
    cumFeed += Number(log.feed_kg ?? 0);
    cumDeaths += log.mortality_count ?? 0;
    const weight = Number(log.average_weight_kg ?? 0);
    if (weight <= 0) continue;
    latestWeightKg = weight;
    if (flock.flock_type !== "broiler") continue;

    const sold = ownDispatches.filter((d) => d.date <= log.log_date);
    const soldBirds = sold.reduce((sum, d) => sum + d.birds_loaded, 0);
    const soldKg = sold.reduce((sum, d) => sum + Number(d.net_weight_kg ?? d.birds_loaded * weight), 0);
    const alive = Math.max(0, flock.initial_count - cumDeaths - soldBirds);
    const gainKg = alive * weight + soldKg - flock.initial_count * Number(flock.chick_weight_kg ?? 0);
    if (gainKg <= 0 || cumFeed <= 0) continue;

    byDate.set(log.log_date, {
      age: daysBetween(flock.arrival_date, log.log_date),
      date: log.log_date,
      fcr: cumFeed / gainKg,
      feedKg: cumFeed,
      gainKg,
    });
  }

  const fcrCurve = [...byDate.values()];
  return {
    deaths,
    birdsSold,
    feedKg,
    mortalityPct,
    latestWeightKg,
    fcr: fcrCurve.at(-1) ?? null,
    fcrCurve,
  };
}

/** One FCR across several flocks: total feed over total gain, not an average of ratios. */
export function combinedFcr(stats: FlockStats[]) {
  const points = stats.map((s) => s.fcr).filter((p): p is FcrPoint => p !== null);
  const feed = points.reduce((sum, p) => sum + p.feedKg, 0);
  const gain = points.reduce((sum, p) => sum + p.gainKg, 0);
  return gain > 0 ? feed / gain : null;
}
