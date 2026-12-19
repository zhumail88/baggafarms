const TIME_ZONE = "Asia/Karachi";

/** Lakh grouping, e.g. 250000 -> "2,50,000". */
export function formatNumber(value: number, fractionDigits = 0) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** PKR with lakh grouping, e.g. 250000 -> "Rs. 2,50,000". */
export function formatPKR(amount: number) {
  const sign = amount < 0 ? "-" : "";
  return `${sign}Rs. ${formatNumber(Math.abs(Math.round(amount)))}`;
}

/** e.g. "19 Dec 2026". */
export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

/** e.g. "Saturday, 19 December 2026". */
export function formatLongDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

/** e.g. "14:05". */
export function formatTime(value: string | Date) {
  return new Date(value).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
}

/** Today's date in farm time as YYYY-MM-DD, for date inputs. */
export function todayISO() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

/** Whole days since arrival, counted in farm time. Arrival day is day 0. */
export function flockAgeDays(arrivalDate: string) {
  const [y, m, d] = todayISO().split("-").map(Number);
  const [ay, am, ad] = arrivalDate.slice(0, 10).split("-").map(Number);
  const diff = Date.UTC(y, m - 1, d) - Date.UTC(ay, am - 1, ad);
  return Math.max(0, Math.round(diff / 86_400_000));
}

/** Share of birds lost, as a percentage. */
export function lossPercent(initial: number, current: number) {
  if (!initial) return 0;
  return ((initial - current) / initial) * 100;
}

/** Text color class for a mortality percentage. */
export function mortalityTone(percent: number) {
  if (percent >= 5) return "text-loss";
  if (percent >= 3) return "text-warn";
  return "text-foreground";
}
