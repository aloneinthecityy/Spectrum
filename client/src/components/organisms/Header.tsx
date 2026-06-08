import React from 'react';
import { Layers } from 'lucide-react';
import type { HeaderProps } from '../../interfaces/DashboardTemplateProps';

export function Header({ projectName, children }: HeaderProps & { children?: React.ReactNode }) {
  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-8 relative z-10">
      <div className="flex items-center gap-5">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl bg-primary shadow-primary/30"
        >
          <Layers size={28} color="white" />
        </div>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tighter">
              Overview <span className="text-primary">Spectrum</span>
            </h1>
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold border text-primary border-primary/40 bg-primary/5">
              {projectName}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-textDim">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
            <span>MONITORAMENTO ATIVO</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {children}
      </div>
    </header>
  );
};
