import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface HealthStatusProps {
  score: string | number;
}

export const HealthStatus: React.FC<HealthStatusProps> = ({ score }) => (
  <div className="flex items-center gap-3 border border-success/40 bg-success/5 px-5 py-3 rounded-full shadow-lg">
    <ShieldCheck size={20} className="text-success" />
    <span className="text-success font-bold text-sm tracking-tight">{score}% SAUDÁVEL</span>
  </div>
);
