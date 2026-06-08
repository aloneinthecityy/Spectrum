import React from 'react';
import { Clock, ChevronDown } from 'lucide-react';

interface TimeFilterButtonProps {
  timeFilter: string;
  onClick?: () => void;
}

export const TimeFilterButton: React.FC<TimeFilterButtonProps> = ({ timeFilter, onClick }) => (
  <button
    className="border border-border bg-card px-5 py-3 rounded-2xl flex items-center gap-3 text-sm font-bold transition-all hover:bg-white/5"
    onClick={onClick}
  >
    <Clock size={18} />
    {timeFilter}
    <ChevronDown size={16} />
  </button>
);
