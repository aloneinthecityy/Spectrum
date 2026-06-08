import React from "react";
import { ChangeIndicator } from "../atoms/ChangeIndicator";
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  change: {
    value: number;
    isPositive: boolean;
  };
  icon: LucideIcon;
}

export const KPICard = ({ title, value, change, icon: Icon }: KPICardProps) => {
  const changeColor = change.isPositive ? "text-success" : "text-error";
  const ArrowIcon = change.isPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="border border-border bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-textDim text-sm mb-2">{title}</p>
          <h3 className="text-2xl font-bold text-text">{value}</h3>
        </div>
        <Icon size={24} className="text-primary opacity-50" />
      </div>
      {/* <div className={`flex items-center gap-1 ${changeColor}`}>
        <ArrowIcon size={16} />
        <span className="text-sm font-medium">
          {change.value > 0 ? "+" : ""}
          {change.value}%
        </span>
      </div> */}
    </div>
  );
};
