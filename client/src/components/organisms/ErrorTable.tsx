import React from "react";
import { ArrowRight } from "lucide-react";

interface ErrorItem {
  msg: string;
  svc: string;
  time: string;
}

interface ErrorTableProps {
  errors: ErrorItem[];
}

export const ErrorTable: React.FC<ErrorTableProps> = ({ errors }) => {
  return (
    <div className="border border-border bg-card rounded-[32px] overflow-hidden shadow-2xl">
      <div className="p-6 border-b border-border flex justify-between items-center bg-white/[0.01]">
        <h3 className="font-bold text-sm uppercase tracking-[0.2em] text-primary">
          Top Erros Ativos
        </h3>
        <span className="text-[10px] px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30">
          REALTIME
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <tbody className="divide-y divide-border">
            {errors.length > 0 ? (
              errors.slice(0, 4).map((item, i) => (
                <tr
                  key={i}
                  className="hover:bg-white/[0.03] transition-colors group"
                >
                  <td className="px-8 py-5 font-mono text-xs text-text">
                    {item.msg}
                  </td>
                  <td className="px-8 py-5">
                    <span className="bg-black/30 px-3 py-1 rounded-lg text-[10px] uppercase font-bold text-indigo-300 border border-indigo-500/10">
                      {item.svc}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right text-xs text-textDim">
                    {item.time}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="px-8 py-5 text-center text-xs text-textDim"
                >
                  Nenhum erro detectado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
