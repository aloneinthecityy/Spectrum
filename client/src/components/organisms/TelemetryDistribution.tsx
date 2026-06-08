import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Layout, AlertCircle } from "lucide-react";

interface TelemetryDistributionProps {
  data: Array<{ name: string; value: number; color: string }>;
}

export const TelemetryDistribution: React.FC<TelemetryDistributionProps> = ({
  data,
}) => {
  const hasData = data && data.length > 0;
  
  return (
    <div className="border border-border bg-card p-10 rounded-[32px] shadow-xl">
      <h2 className="text-xl font-bold mb-10 flex items-center gap-3">
        <Layout size={22} className="text-primary" />
        Origem da Telemetria
      </h2>

      {hasData ? (
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={110}
                paddingAngle={12}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="none"
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" align="center" iconType="circle" />
            </PieChart>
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
