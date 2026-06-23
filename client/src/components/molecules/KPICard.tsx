import { useState } from "react";
import { HelpCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    isPositive: boolean;
  };
  icon: LucideIcon;
  explanation: string;
}

export const KPICard = ({ title, value, icon: Icon, explanation }: KPICardProps) => {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div
      onClick={() => setShowInfo(!showInfo)}
      className="border border-border bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all cursor-help hover:border-primary/50 hover:bg-card/90 select-none relative group h-[115px] flex flex-col justify-between"
    >
      <HelpCircle className="absolute top-2 right-2 text-textDim/30 group-hover:text-primary transition-colors" size={14} />
      
      {showInfo ? (
        <div className="flex flex-col justify-between h-full">
          <p className="text-[11px] font-semibold text-primary">Sobre {title}</p>
          <p className="text-[9px] leading-tight text-textDim mt-1">
            {explanation}
          </p>
          <span className="text-[8px] text-primary/75 mt-auto">Clique para voltar</span>
        </div>
      ) : (
        <div className="flex flex-col justify-between h-full">
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-textDim text-sm">{title}</p>
              <h3 className="text-2xl font-bold text-text mt-1">{value}</h3>
            </div>
            <Icon size={24} className="text-primary opacity-50 mt-1" />
          </div>
        </div>
      )}
    </div>
  );
};
