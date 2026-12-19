"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { formatNumber, formatPKR, mortalityTone } from "@/lib/format";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import type { DashboardMetrics } from "@/app/actions/dashboard";

const SERIES_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

function Stat({
  label,
  value,
  note,
  valueClassName,
  className,
}: {
  label: string;
  value: string;
  note: string;
  valueClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2 p-4 sm:p-5", className)}>
      <p className="text-sm text-subtle">{label}</p>
      <p className={cn("font-mono text-lg font-medium tracking-tight whitespace-nowrap sm:text-2xl lg:text-[1.75rem] lg:leading-9", valueClassName)}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function fcrNote(metrics: DashboardMetrics) {
  if (metrics.currentFCR !== null) return "kg feed per kg gained";
  if (!metrics.hasBroilers) return "Broiler flocks only";
  return "Needs a log with a sample weight";
}

export default function MetricsCards({ metrics }: { metrics: DashboardMetrics }) {
  const showProfit = metrics.pnl !== null;
  const names = Object.fromEntries(metrics.fcrSeries.map((s) => [s.id, s.name]));

  return (
    <div className="flex flex-col gap-6">
      <Panel>
        <div className={cn("grid grid-cols-2 gap-px bg-border [&>*]:bg-card", showProfit ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          <Stat
            label="Live birds"
            value={formatNumber(metrics.activeBirds)}
            note={`${formatNumber(metrics.placedBirds)} placed, ${formatNumber(metrics.birdsSold)} sold`}
          />
          <Stat
            label="Mortality"
            value={`${metrics.mortalityRate.toFixed(1)}%`}
            note={`${formatNumber(metrics.deaths)} ${metrics.deaths === 1 ? "bird" : "birds"} died`}
            valueClassName={mortalityTone(metrics.mortalityRate)}
          />
          <Stat
            label="Feed conversion"
            value={metrics.currentFCR === null ? "—" : metrics.currentFCR.toFixed(2)}
            note={fcrNote(metrics)}
            className={cn(!showProfit && "col-span-2 lg:col-span-1")}
          />
          {metrics.pnl !== null && (
            <Stat
              label="Net profit"
              value={formatPKR(metrics.pnl)}
              note="Income less expenses, all time"
              valueClassName={metrics.pnl >= 0 ? "text-primary" : "text-loss"}
            />
          )}
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Feed conversion by flock age" aside="From daily logs with a sample weight" />
        {metrics.fcrChart.length === 0 ? (
          <p className="border-t border-border px-5 py-8 text-sm text-subtle">
            No curve yet. Enter a sample weight in the daily log and FCR is plotted for that day.
          </p>
        ) : (
          <>
            {metrics.fcrSeries.length > 1 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-1 px-5 pb-2 text-xs text-subtle">
                {metrics.fcrSeries.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className={cn("h-0.5 w-4 rounded-full", ["bg-chart-1", "bg-chart-2", "bg-chart-3"][i])}
                    />
                    {s.name}
                  </li>
                ))}
              </ul>
            )}
            <div className="h-72 px-2 pb-4 md:h-80 md:px-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.fcrChart} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="age"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontFamily: "var(--font-plex-mono)" }}
                    tickFormatter={(v: number) => `D${v}`}
                    tickMargin={10}
                    padding={{ left: 12, right: 24 }}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tickLine={false}
                    axisLine={false}
                    width={44}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontFamily: "var(--font-plex-mono)" }}
                    tickFormatter={(v: number) => v.toFixed(1)}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--input)" }}
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 13,
                      boxShadow: "0 2px 8px rgb(20 22 20 / 0.06)",
                    }}
                    labelStyle={{ color: "var(--subtle)", marginBottom: 4 }}
                    itemStyle={{ color: "var(--foreground)", fontFamily: "var(--font-plex-mono)" }}
                    labelFormatter={(v) => `Day ${v}`}
                    formatter={(v, key) => [Number(v).toFixed(2), names[String(key)] ?? "FCR"]}
                  />
                  {metrics.fcrSeries.map((s, i) => (
                    <Line
                      key={s.id}
                      type="monotone"
                      dataKey={s.id}
                      name={s.id}
                      connectNulls
                      stroke={SERIES_COLORS[i]}
                      strokeWidth={2}
                      isAnimationActive={false}
                      dot={{ r: 3, fill: "var(--card)", stroke: SERIES_COLORS[i], strokeWidth: 2 }}
                      activeDot={{ r: 4, fill: SERIES_COLORS[i], stroke: "var(--card)", strokeWidth: 2 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
