import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartTooltip } from '../molecules/ChartTooltip';

interface PerformanceChartProps {
  data: any[];
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
  const hasData = data && data.length > 0;
  
  // Extrair TODAS as rotas únicas de todos os elementos, não apenas do primeiro
  const allRoutes = React.useMemo(() => {
    if (!hasData) return [];
    
    const routesSet = new Set<string>();
    data.forEach(item => {
      Object.keys(item).forEach(key => {
        if (key !== 'time') {
          routesSet.add(key);
        }
      });
    });
    
    return Array.from(routesSet).sort();
  }, [data, hasData]);
  
  return (
    <div className="border border-border bg-card p-10 rounded-[32px] mb-12 shadow-2xl relative z-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Performance do Sistema</h2>
          <p className="text-sm mt-1 text-textDim">Latência P95 por rota em tempo real (ms)</p>
        </div>
        {hasData ? (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5">
            <div
              className="w-3 h-3 rounded-full shadow-[0_0_8px_#7259FD]"
              style={{ backgroundColor: 'var(--color-primary)' }}
            ></div>
            <span className="text-xs font-bold uppercase tracking-widest">P95 Latency</span>
          </div>
        ) : null}
      </div>

      {hasData ? (
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.length > 0 ? data : []}>
              <defs>
                <linearGradient id="colorPurple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="var(--color-textDim)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={15}
              />
              <YAxis
                stroke="var(--color-textDim)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `${v}ms`}
              />
              <Tooltip content={<ChartTooltip />} />
              {allRoutes.length > 0 &&
                allRoutes.map((route, index) => {
                  const colors = ['var(--color-primary)', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];
                  return (
                    <Area
                      key={`area-${route}-${index}`}
                      type="monotone"
                      dataKey={route}
                      stroke={colors[index % colors.length]}
                      strokeWidth={index === 0 ? 4 : 2}
                      fillOpacity={index === 0 ? 1 : 0.3}
                      fill={index === 0 ? 'url(#colorPurple)' : 'transparent'}
                      activeDot={{ r: 10, strokeWidth: 0, fill: 'var(--color-text)' }}
                      name={route}
                    />
                  );
                })}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-textDim">Nenhum dado disponível</p>
            <p className="text-textDim text-sm mt-2">Aguardando dados de performance...</p>
          </div>
        </div>
      )}
    </div>
  );
};
