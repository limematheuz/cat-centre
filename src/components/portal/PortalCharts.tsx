import { useId } from "react";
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

const axes = { tickLine: false, axisLine: false, tick: { fill: "#48627a", fontSize: 12, fontWeight: 650 } };
const bubble = {
  background: "#123c5b",
  color: "white",
  border: "1px solid #ffffff45",
  borderRadius: 18,
  boxShadow: "0 6px 20px #0d3b6626",
  fontSize: 14,
};
interface Props {
  data: { label: string; value: number }[];
  label: string;
  type: "pain" | "activity";
}

export default function PortalCharts({ data, label, type }: Props) {
  const id = useId().replaceAll(":", "");
  const animate =
    typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tip = (
    <Tooltip
      cursor={{ stroke: "#1b4965", strokeDasharray: "4 4", fill: "#0d3b6609" }}
      contentStyle={bubble}
      itemStyle={{ color: "#bcf1eb" }}
      formatter={(v) => [Number(v).toLocaleString(undefined, { maximumFractionDigits: 1 }), label]}
    />
  );
  return (
    <figure aria-label={label} className="min-w-0">
      <div className="h-52 w-full font-accent">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {type === "pain" ? (
            <AreaChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }} accessibilityLayer>
              <defs>
                <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#00a896" stopOpacity=".33" />
                  <stop offset="100%" stopColor="#00a896" stopOpacity=".01" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#cddfe9" strokeDasharray="4 5" />
              <XAxis
                {...axes}
                dataKey="label"
                minTickGap={18}
                tickMargin={9}
                padding={{ left: 10, right: 10 }}
              />
              <YAxis {...axes} domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} width={26} />
              {tip}
              <Area
                dataKey="value"
                type="monotone"
                stroke="#008b7b"
                strokeWidth={3.5}
                fill={`url(#${id})`}
                dot={{ fill: "#fff", stroke: "#008b7b", strokeWidth: 2, r: 4 }}
                activeDot={{ fill: "#0d3b66", stroke: "white", strokeWidth: 3, r: 7 }}
                isAnimationActive={animate}
                animationDuration={620}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 24, left: 0, right: 0, bottom: 0 }} accessibilityLayer>
              <XAxis {...axes} dataKey="label" interval={0} tickMargin={8} />
              {tip}
              <Bar
                dataKey="value"
                fill="#008b7b"
                background={{ fill: "#e7f1f5", radius: 12 }}
                radius={[12, 12, 12, 12]}
                maxBarSize={29}
                label={{ position: "top", fill: "#0d3b66", fontWeight: 700, fontSize: 13 }}
                isAnimationActive={animate}
                animationDuration={550}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {data.map((d) => d.label + " " + Number(d.value.toFixed(1))).join(", ")}
      </figcaption>
    </figure>
  );
}
