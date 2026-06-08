import React from 'react';
import { ArrowRight } from 'lucide-react';

interface SlowEndpoint {
  route: string;
  val: number;
}

interface EndpointsTableProps {
  endpoints: SlowEndpoint[];
}

export const EndpointsTable: React.FC<EndpointsTableProps> = ({ endpoints }) => {
  return (
    <div className="border border-border bg-card rounded-[32px] overflow-hidden shadow-2xl">
      <div className="p-6 border-b border-border flex justify-between items-center bg-white/[0.01]">
        <h3 className="font-bold text-sm uppercase tracking-[0.2em] text-primary">Endpoints em Alerta</h3>
        <span className="text-[10px] px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30">
          LATENCY
        </span>
      </div>
      <div className="overflow-x-auto text-sm">
        <table className="w-full text-left">
          <tbody className="divide-y divide-border">
            {endpoints.length > 0 ? (
              endpoints.slice(0, 4).map((item, i) => (
                <tr key={i} className="hover:bg-white/[0.03] transition-colors group">
                  <td className="px-8 py-5 font-mono text-xs text-primary">{item.route}</td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <span
                        className="font-bold text-base"
                        style={{
                          color: item.val > 500 ? 'var(--color-error)' : 'var(--color-warning)',
                          fontFamily: 'Roboto',
                        }}
                      >
                        {item.val}ms
                      </span>
                      <ArrowRight size={14} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-8 py-5 text-center text-xs text-textDim">
                  Nenhum endpoint monitorado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
