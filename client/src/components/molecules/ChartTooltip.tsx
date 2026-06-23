import React from 'react';

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string; dataKey: string; payload: any; stroke: string }>;
  label?: string;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    // Pegar o primeiro payload (que contém todos os dados do ponto de tempo)
    const data = payload[0].payload;
    const time = data.time;
    
    return (
      <div className="border shadow-2xl p-4 rounded-2xl backdrop-blur-md bg-card border-border max-w-xs">
        <p className="text-[10px] uppercase font-bold mb-2 tracking-widest text-textDim">
          {time}
        </p>
        
        {/* Mostrar TODAS as rotas com valores para esse ponto de tempo */}
        <div className="space-y-1.5">
          {Object.entries(data)
            .filter(([key]) => key !== 'time')
            .map(([route, value]) => {
              // Encontrar a cor desta rota no payload
              const routePayload = payload.find(p => p.dataKey === route);
              const color = routePayload?.stroke || '#888';
              
              return (
                <div key={route} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs text-textDim">{route}:</span>
                  </div>
                  <span className="text-xs font-bold text-text">{(value as string | number)}ms</span>
                </div>
              );
            })}
        </div>
      </div>
    );
  }
  return null;
};
