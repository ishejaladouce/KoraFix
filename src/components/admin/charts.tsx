"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Point } from "@/lib/queries/admin";
import { useT } from "@/i18n/client";

// The same colour names as the rest of the site, so charts follow dark and light mode
const FG = "var(--fg)";
const fade = (percent: number) => `color-mix(in oklab, var(--fg) ${percent}%, transparent)`;
const axisTick = { fontSize: 12, fill: "var(--muted)" };

const tooltipStyle = {
  contentStyle: {
    background: "var(--faint)",
    border: `1px solid ${fade(20)}`,
    borderRadius: 14,
    fontSize: 13,
    boxShadow: "0 8px 24px var(--shade)",
  },
  labelStyle: { color: FG, fontWeight: 500, marginBottom: 2 },
  itemStyle: { color: FG },
  cursor: { fill: fade(6) },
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
  const t = useT();
  return (
    <>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 600, height: 240 }}>
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid style={{ stroke: fade(10) }} vertical={false} />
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
              labelFormatter={(label) => t("Week of {}", String(label))}
              formatter={(value) => [money ? rwf(Number(value)) : String(value), name]}
            />
            <Bar dataKey="value" name={name} fill={FG} radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <HiddenTable data={data} name={name} money={money} />
    </>
  );
}

/** A ranking, biggest first. Plain HTML, so long names always fit. */
export function RankedBars({ data, money }: { data: Point[]; money?: boolean }) {
  const t = useT();
  if (data.length === 0) {
    return <p className="rounded-2xl bg-faint p-5 text-fg/70">{t("Nothing to show yet.")}</p>;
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
          <div className="mt-1.5 h-2 rounded-full bg-soft" aria-hidden="true">
            <div className="h-2 rounded-full bg-fg" style={{ width: `${(point.value / most) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
