import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface ChangeIndicatorProps {
  value: string | number;
  isPositive?: boolean;
}

export const ChangeIndicator: React.FC<ChangeIndicatorProps> = ({ value, isPositive = true }) => {
  const isValuePositive = typeof value === 'string' && value.startsWith('+');
  const positive = isPositive !== undefined ? isPositive : isValuePositive;
  
  return (
    <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${
      positive 
        ? 'text-emerald-400 bg-emerald-400/10' 
        : 'text-rose-400 bg-rose-400/10'
    }`}>
      {value}
      {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
    </span>
  );
};
