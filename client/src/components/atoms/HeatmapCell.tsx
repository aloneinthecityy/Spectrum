import React, { useMemo } from 'react';

interface HeatmapCellProps {
  status: 'fast' | 'slow' | 'error';
  minute: number;
}

export const HeatmapCell: React.FC<HeatmapCellProps> = ({ status, minute }) => {
  const bgColor = useMemo(() => {
    if (status === 'error') return 'bg-error';
    if (status === 'slow') return 'bg-warning';
    return 'bg-primary';
  }, [status]);

  const opacity = status === 'fast' ? 'opacity-30' : 'opacity-100';
  const shadow = status !== 'fast' ? `shadow-[0_0_10px_var(--color-${status === 'error' ? 'error' : 'primary'})40]` : '';

  return (
    <div 
      className={`aspect-square rounded-[4px] transition-all hover:scale-125 cursor-help ${bgColor} ${opacity}`}
      title={`Minuto ${minute}: ${status === 'fast' ? 'Saudável' : status === 'slow' ? 'Latência Alta' : 'Erro'}`}
    />
  );
};
