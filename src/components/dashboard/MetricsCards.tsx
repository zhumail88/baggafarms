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

type DashboardMetrics = {
  activeBirds: number;
  initialBirds: number;
  mortalityRate: string;
  currentFCR: string;
  pnl: number;
  fcrChart: { day: string; fcr: number }[];
};

function Stat({
  label,
  value,
  note,
  valueClassName,
}: {
  label: string;
  value: string;
  note: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
      <p className="text-sm text-subtle">{label}</p>
      <p className={cn("font-mono text-lg font-medium tracking-tight whitespace-nowrap sm:text-2xl lg:text-[1.75rem] lg:leading-9", valueClassName)}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

export default function MetricsCards({ metrics }: { metrics: DashboardMetrics }) {
  const mortality = Number(metrics.mortalityRate);
  const lost = metrics.initialBirds - metrics.activeBirds;

  return (
    <div className="flex flex-col gap-6">
      <Panel>
        <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4 [&>*]:bg-card">
          <Stat
            label="Live birds"
            value={formatNumber(metrics.activeBirds)}
            note={`of ${formatNumber(metrics.initialBirds)} placed`}
          />
          <Stat
            label="Mortality"
            value={`${metrics.mortalityRate}%`}
            note={`${formatNumber(lost)} birds lost`}
            valueClassName={mortalityTone(mortality)}
          />
          <Stat label="Feed conversion" value={metrics.currentFCR} note="kg feed per kg live weight" />
          <Stat
            label="Net profit"
            value={formatPKR(metrics.pnl)}
            note="Income less expenses, all time"
            valueClassName={metrics.pnl >= 0 ? "text-primary" : "text-loss"}
          />
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Feed conversion by flock age" aside="Sample curve, not from your logs yet" />
        <div className="h-72 px-2 pb-4 md:h-80 md:px-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics.fcrChart} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontFamily: "var(--font-plex-mono)" }}
                tickMargin={10}
                padding={{ left: 12, right: 24 }}
              />
              <YAxis
                domain={[1, "auto"]}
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
                formatter={(v) => [Number(v).toFixed(2), "FCR"]}
              />
              <Line
                type="monotone"
                dataKey="fcr"
                stroke="var(--primary)"
                strokeWidth={2}
                isAnimationActive={false}
                dot={{ r: 3, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 2 }}
                activeDot={{ r: 4, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
