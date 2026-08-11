"use client";

import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { Pencil } from "lucide-react";

const NAVY = "#1A487A";
const CRITICAL = "#DC2626";

function generateNightData() {
  const points = [];
  const totalMinutes = 8 * 60;
  const apneaEvents = [130];
  for (let m = 0; m <= totalMinutes; m += 5) {
    const hour = Math.floor(m / 60);
    const min = m % 60;
    const label = `${(22 + hour) % 24}:${min.toString().padStart(2, "0")}`;
    const nearEvent = apneaEvents.find((e) => m >= e && m <= e + 15);
    let rate;
    if (nearEvent !== undefined) {
      const offset = m - nearEvent;
      if (offset < 5) rate = Math.max(5, 17 - offset * 2.4);
      else if (offset < 8) rate = 5;
      else rate = Math.min(19, (offset - 8) * 3 + 6);
    } else {
      rate = 17 + Math.sin(m / 40) * 1.5;
    }
    points.push({
      minute: m,
      time: label,
      rate: Math.round(rate * 10) / 10,
      event: nearEvent !== undefined && m - nearEvent >= 5 && m - nearEvent < 8,
    });
  }
  return points;
}

export default function BreathingChart() {
  const [data] = useState(() => generateNightData());
  const events = useMemo(() => data.filter((d) => d.event), [data]);

  return (
    <div className="px-5">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <span className="w-2 h-2 rounded-full bg-brand-navy" /> Last 8 hours
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={NAVY} stopOpacity={0.15} />
              <stop offset="100%" stopColor={NAVY} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="time"
            interval={35}
            tick={{ fontSize: 10, fill: "#94A3B8" }}
            axisLine={{ stroke: "#E2E8F0" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 25]}
            ticks={[5, 10, 15, 20, 25]}
            tick={{ fontSize: 10, fill: "#94A3B8" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 11 }}
            formatter={(value) => [`${value} breaths/min`, "Rate"]}
          />
          <Area type="monotone" dataKey="rate" stroke={NAVY} strokeWidth={2} fill="url(#rateFill)" />
          {events.map((e, i) => (
            <ReferenceDot key={i} x={e.time} y={e.rate} r={5} fill={CRITICAL} stroke="white" strokeWidth={2} />
          ))}
        </AreaChart>
      </ResponsiveContainer>

      <button className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-500 text-sm py-3 rounded-xl mt-4 mb-8">
        <Pencil size={14} /> Add a note about tonight
      </button>
    </div>
  );
}
