import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Server, AlertCircle } from "lucide-react";

interface StatusDistributionProps {
  data: Array<{ status: string; count: number }>;
}

export const StatusDistribution: React.FC<StatusDistributionProps> = ({
  data,
}) => {
  const hasData = data && data.length > 0;
  return (
    <div className="border border-border bg-card p-10 rounded-[32px] shadow-xl">
      <h2 className="text-xl font-bold mb-10 flex items-center gap-3">
        <Server size={22} className="text-primary" />
        Distribuição de Resposta (HTTP)
      </h2>

      {hasData ? (
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: -20 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                horizontal={false}
              />
              <XAxis type="number" hide />
              <YAxis
                dataKey="status"
                type="category"
                stroke="var(--color-text)"
                fontSize={14}
                fontWeight="bold"
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                contentStyle={{
                  backgroundColor: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "16px",
                }}
              />
              <Bar
                dataKey="count"
                radius={[0, 12, 12, 0]}
                barSize={36}
                fill="var(--color-primary)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-center">
            <AlertCircle size={48} className="text-textDim mx-auto mb-4" />
            <p className="text-textDim">Nenhum dado disponível</p>
            <p className="text-textDim text-sm mt-2">
              Aguardando dados de telemetria...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
