"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Point } from "@/lib/queries/admin";

const INK = "#111111";
const MUTED = "rgba(17, 17, 17, 0.65)";
const axisTick = { fontSize: 12, fill: MUTED };

const tooltipStyle = {
  contentStyle: {
    background: "#ffffff",
    border: "1px solid rgba(17, 17, 17, 0.1)",
    borderRadius: 14,
    fontSize: 13,
    boxShadow: "0 8px 24px rgba(17, 17, 17, 0.08)",
  },
  labelStyle: { color: INK, fontWeight: 500, marginBottom: 2 },
  itemStyle: { color: INK },
  cursor: { fill: "#f4f1ea" },
};

const rwf = (value: number) => `RWF ${value.toLocaleString("en-US")}`;
const short = (value: number) =>
  value >= 1_000_000 ? `${value / 1_000_000}M` : value >= 1000 ? `${value / 1000}k` : String(value);

/** The same numbers as text, for screen readers */
function HiddenTable({ data, name, money }: { data: Point[]; name: string; money?: boolean }) {
  return (
    <table className="sr-only">
      <caption>{name}</caption>
      <tbody>
        {data.map((point) => (
          <tr key={point.label}>
            <th scope="row">{point.label}</th>
            <td>{money ? rwf(point.value) : point.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** One value per week */
export function WeekChart({ data, name, money }: { data: Point[]; name: string; money?: boolean }) {
  return (
    <>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 600, height: 240 }}>
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid stroke="rgba(17, 17, 17, 0.08)" vertical={false} />
            <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} minTickGap={8} />
            <YAxis
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              width={money ? 46 : 28}
              allowDecimals={false}
              tickFormatter={(value: number) => (money ? short(value) : String(value))}
            />
            <Tooltip
              {...tooltipStyle}
              labelFormatter={(label) => `Week of ${label}`}
              formatter={(value) => [money ? rwf(Number(value)) : String(value), name]}
            />
            <Bar dataKey="value" name={name} fill={INK} radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <HiddenTable data={data} name={name} money={money} />
    </>
  );
}

/** A ranking, biggest first. Plain HTML, so long names always fit. */
export function RankedBars({ data, money }: { data: Point[]; money?: boolean }) {
  if (data.length === 0) {
    return <p className="rounded-2xl bg-cream p-5 text-ink/70">Nothing to show yet.</p>;
  }
  const most = Math.max(...data.map((point) => point.value), 1);
  return (
    <ol className="grid gap-4">
      {data.map((point) => (
        <li key={point.label}>
          <p className="flex justify-between gap-4 text-sm">
            <span>{point.label}</span>
            <span className="shrink-0 font-medium tabular-nums">
              {money ? rwf(point.value) : point.value}
            </span>
          </p>
          <div className="mt-1.5 h-2 rounded-full bg-cream" aria-hidden="true">
            <div className="h-2 rounded-full bg-ink" style={{ width: `${(point.value / most) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
