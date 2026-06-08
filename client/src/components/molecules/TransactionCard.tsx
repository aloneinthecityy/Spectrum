import React from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';
import type { Transaction } from '../../services/apm';

interface TransactionCardProps {
  transaction: Transaction;
  onClick?: () => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({ transaction, onClick }) => {
  const isError = transaction.status >= 400;
  const statusBgClass = isError ? 'bg-error shadow-[0_0_8px_#ef4444]' : 'bg-success shadow-[0_0_8px_#10b981]';
  
  return (
    <div 
      onClick={onClick}
      className="p-6 rounded-[24px] border border-border-apm bg-card-apm flex items-center justify-between group cursor-pointer transition-all hover:translate-x-2"
    >
      <div className="flex items-center gap-8">
        <span className="text-[10px] font-mono font-bold text-textDim-apm">{transaction.timestamp}</span>
        <div className="flex items-center gap-4">
          <div className={`w-2.5 h-2.5 rounded-full ${statusBgClass}`}></div>
          <span className="font-bold text-base tracking-tight text-text">
            {transaction.method} <span className="text-primary">{transaction.route}</span>
          </span>
        </div>
      </div>
      <div className="flex items-center gap-10">
        <div className="text-right">
          <p className="text-[9px] uppercase font-bold tracking-widest mb-1 text-textDim-apm">Latency</p>
          <p 
            className="font-bold text-base" 
            style={{ fontFamily: 'Roboto', color: isError ? '#ef4444' : '#F2F2F2' }}
          >
            {transaction.duration}
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-white/5 group-hover:bg-primary group-hover:text-white transition-all duration-300">
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-all text-textDim-apm" />
        </div>
      </div>
    </div>
  );
};
