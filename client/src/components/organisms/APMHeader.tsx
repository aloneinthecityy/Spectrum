import React, { useState } from "react";
import { AlertCircle, Zap, TrendingUp, Activity, HelpCircle } from "lucide-react";

interface APMHeaderProps {
  summary: {
    totalEndpoints: number;
    critical: number;
    warning: number;
    healthy: number;
    avgLatency: number;
    avgErrorRate: number;
  };
}

export const APMHeader: React.FC<APMHeaderProps> = ({ summary }) => {
  const [showCriticalHelp, setShowCriticalHelp] = useState(false);
  const [showWarningHelp, setShowWarningHelp] = useState(false);
  const [showAvgLatencyHelp, setShowAvgLatencyHelp] = useState(false);
  const [showAvgErrorHelp, setShowAvgErrorHelp] = useState(false);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
      {/* Endpoints Críticos */}
      <div
        onClick={() => setShowCriticalHelp(!showCriticalHelp)}
        className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-red-500/50 hover:bg-card/90 transition-all select-none relative group h-[160px] flex flex-col justify-between"
      >
        <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-red-500 transition-colors" size={16} />
        {showCriticalHelp ? (
          <div className="flex flex-col justify-between h-full">
            <p className="text-xs font-semibold text-red-500">Endpoints Críticos</p>
            <p className="text-[10px] leading-relaxed text-textDim mt-2">
              Endpoints que possuem taxa de erro acima de 5% ou latência P95 maior que 1000ms. Exigem atenção imediata da equipe.
            </p>
            <span className="text-[9px] text-red-500/75 mt-auto">Clique para voltar</span>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
                  Críticos
                </p>
                <p className="text-4xl font-bold text-text">{summary.critical}</p>
              </div>
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#fee2e2" }}
              >
                <AlertCircle size={24} style={{ color: "#dc2626" }} />
              </div>
            </div>
            <p className="text-xs text-textDim">endpoints com problemas</p>
          </div>
        )}
      </div>

      {/* Endpoints com Alerta */}
      <div
        onClick={() => setShowWarningHelp(!showWarningHelp)}
        className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-amber-500/50 hover:bg-card/90 transition-all select-none relative group h-[160px] flex flex-col justify-between"
      >
        <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-amber-500 transition-colors" size={16} />
        {showWarningHelp ? (
          <div className="flex flex-col justify-between h-full">
            <p className="text-xs font-semibold text-amber-500">Endpoints em Alerta</p>
            <p className="text-[10px] leading-relaxed text-textDim mt-2">
              Endpoints com taxa de erro entre 1% e 5% ou latência P95 entre 500ms e 1000ms. Podem estar sofrendo degradação.
            </p>
            <span className="text-[9px] text-amber-500/75 mt-auto">Clique para voltar</span>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
                  Alertas
                </p>
                <p className="text-4xl font-bold text-text">{summary.warning}</p>
              </div>
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#fef3c7" }}
              >
                <TrendingUp size={24} style={{ color: "#d97706" }} />
              </div>
            </div>
            <p className="text-xs text-textDim">endpoints em risco</p>
          </div>
        )}
      </div>

      {/* Latência Média */}
      <div
        onClick={() => setShowAvgLatencyHelp(!showAvgLatencyHelp)}
        className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-primary/50 hover:bg-card/90 transition-all select-none relative group h-[160px] flex flex-col justify-between"
      >
        <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-primary transition-colors" size={16} />
        {showAvgLatencyHelp ? (
          <div className="flex flex-col justify-between h-full">
            <p className="text-xs font-semibold text-primary">Latência Média</p>
            <p className="text-[10px] leading-relaxed text-textDim mt-2">
              Média simples dos tempos de resposta medidos entre todas as requisições de todos os endpoints cadastrados.
            </p>
            <span className="text-[9px] text-primary/75 mt-auto">Clique para voltar</span>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
                  Latência Média
                </p>
                <p className="text-4xl font-bold text-text">{summary.avgLatency}ms</p>
              </div>
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#e0e7ff" }}
              >
                <Zap size={24} style={{ color: "#7259FD" }} />
              </div>
            </div>
            <p className="text-xs text-textDim">tempo de resposta</p>
          </div>
        )}
      </div>

      {/* Taxa de Erro Média */}
      <div
        onClick={() => setShowAvgErrorHelp(!showAvgErrorHelp)}
        className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-success/50 hover:bg-card/90 transition-all select-none relative group h-[160px] flex flex-col justify-between"
      >
        <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-success transition-colors" size={16} />
        {showAvgErrorHelp ? (
          <div className="flex flex-col justify-between h-full">
            <p className="text-xs font-semibold text-success">Taxa de Erro Média</p>
            <p className="text-[10px] leading-relaxed text-textDim mt-2">
              Proporção de requisições com status ERROR sobre o total de acessos de todos os endpoints mapeados no Spectrum.
            </p>
            <span className="text-[9px] text-success/75 mt-auto">Clique para voltar</span>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
                  Taxa de Erro Média
                </p>
                <p className="text-4xl font-bold text-text">{summary.avgErrorRate.toFixed(2)}%</p>
              </div>
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#f0fdf4" }}
              >
                <Activity size={24} style={{ color: "#10b981" }} />
              </div>
            </div>
            <p className="text-xs text-textDim">entre todos endpoints</p>
          </div>
        )}
      </div>
    </div>
  );
};