import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { LucideIcon } from "lucide-react";

interface MetricLineChartProps {
  title: string;
  description: string;
  data: Array<{ time: string; value: number }>;
  unit: string;
  icon: LucideIcon;
  color?: string;
  colorHex?: string;
  yAxisLabel?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="border shadow-2xl p-3 rounded-lg backdrop-blur-md bg-card border-border max-w-xs">
        <p className="text-[10px] uppercase font-bold mb-2 tracking-widest text-textDim">
          {data.time}
        </p>
        <div className="text-sm font-bold text-text">
          {data.value} {label}
        </div>
      </div>
    );
  }
  return null;
};

export function MetricLineChart({
  title,
  description,
  data,
  unit,
  icon: Icon,
  color = "var(--color-primary)",
  colorHex = "#7259FD",
  yAxisLabel = "",
}: MetricLineChartProps) {
  const hasData = data && data.length > 0;
  const sanitizedId = title
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");

  return (
    <div className="border border-border bg-card p-6 rounded-3xl shadow-xl relative z-10">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon size={20} style={{ color }} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-text">{title}</h3>
            <p className="text-xs text-textDim mt-0.5">{description}</p>
          </div>
        </div>
      </div>

      {hasData ? (
        <div className="h-75 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 5, right: 30, left: -15, bottom: 5 }}
            >
              <defs>
                <linearGradient
                  id={`gradient-${sanitizedId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor={colorHex} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={colorHex} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                stroke="var(--color-textDim)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--color-textDim)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                label={{
                  value: yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                content={<CustomTooltip label={unit} />}
                cursor={{
                  stroke: colorHex,
                  strokeWidth: 1.5,
                  strokeDasharray: "3 3",
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={colorHex}
                strokeWidth={3}
                fill={`url(#gradient-${sanitizedId})`}
                dot={false}
                activeDot={{ r: 6, fill: colorHex }}
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-75 flex items-center justify-center">
          <div className="text-center">
            <p className="text-textDim">Nenhum dado disponível nas últimas 24 horas</p>
          </div>
        </div>
      )}
    </div>
  );
}