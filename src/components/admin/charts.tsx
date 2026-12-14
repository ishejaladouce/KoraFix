"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Point } from "@/data/analytics";

const INK = "#161616";
const TAUPE = "#a8987f";
const GRID = "rgba(22, 22, 22, 0.07)";
const axisTick = { fontSize: 11, fill: "rgba(22, 22, 22, 0.5)" };

const tooltipStyle = {
  contentStyle: {
    background: "#ffffff",
    border: "1px solid rgba(22, 22, 22, 0.1)",
    borderRadius: 12,
    fontSize: 12,
    boxShadow: "0 8px 24px rgba(22, 22, 22, 0.06)",
  },
  labelStyle: { color: INK, fontWeight: 500, marginBottom: 4 },
  itemStyle: { color: INK },
  cursor: { fill: "rgba(168, 152, 127, 0.12)" },
};

const rwf = (value: number) => `RWF ${value.toLocaleString("en-US")}`;
const short = (value: number) => (value >= 1000 ? `${Math.round(value / 1000)}k` : String(value));

/** Change over time: an area chart */
export function TrendChart({ data, name }: { data: Point[]; name: string }) {
  return (
    <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 600, height: 260 }}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={TAUPE} stopOpacity={0.35} />
            <stop offset="100%" stopColor={TAUPE} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tick={axisTick} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
        <Tooltip {...tooltipStyle} cursor={{ stroke: TAUPE, strokeDasharray: "4 4" }} />
        <Area
          type="monotone"
          dataKey="value"
          name={name}
          stroke={INK}
          strokeWidth={2}
          fill="url(#trendFill)"
          activeDot={{ r: 4, fill: INK }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** One value per week: a column chart */
export function ColumnChart({ data, name, money }: { data: Point[]; name: string; money?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 600, height: 260 }}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
        <YAxis
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={40}
          allowDecimals={false}
          tickFormatter={(value: number) => (money ? short(value) : String(value))}
        />
        <Tooltip
          {...tooltipStyle}
          formatter={(value) => [money ? rwf(Number(value)) : String(value), name]}
        />
        <Bar dataKey="value" name={name} fill={INK} radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** A ranking: horizontal bars, biggest first */
export function RankedBars({ data, name }: { data: Point[]; name: string }) {
  const sorted = [...data].sort((a, b) => b.value - a.value);

  return (
    <ResponsiveContainer
      width="100%"
      height={sorted.length * 44}
      initialDimension={{ width: 500, height: sorted.length * 44 }}
    >
      <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 32, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fontSize: 12, fill: INK }}
          tickLine={false}
          axisLine={false}
          width={150}
        />
        <Tooltip {...tooltipStyle} formatter={(value) => [String(value), name]} />
        <Bar
          dataKey="value"
          name={name}
          fill={INK}
          radius={[0, 6, 6, 0]}
          barSize={14}
          label={{ position: "right", fontSize: 11, fill: "rgba(22, 22, 22, 0.6)" }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}