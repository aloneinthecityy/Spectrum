import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface InsightCardProps {
  title: string;
  message: string;
  type: 'error' | 'warning';
}

export const InsightCard: React.FC<InsightCardProps> = ({ title, message, type }) => {
  const isError = type === 'error';

  return (
    <div
      className={`p-8 rounded-[28px] border flex items-start gap-5 transition-all hover:bg-white/[0.02] ${
        isError ? 'bg-error/8 border-error/30' : 'bg-primary/8 border-primary/30'
      }`}
    >
      <div className="p-3 rounded-2xl shadow-lg" style={{ backgroundColor: isError ? 'var(--color-error)' : 'var(--color-primary)' }}>
        <AlertTriangle size={24} color="white" />
      </div>
      <div>
        <h4 className="font-bold text-lg mb-1" style={{ color: isError ? 'var(--color-error)' : 'var(--color-primary)' }}>
          {title}
        </h4>
        <p className="text-sm leading-relaxed text-textDim">{message}</p>
      </div>
    </div>
  );
};
