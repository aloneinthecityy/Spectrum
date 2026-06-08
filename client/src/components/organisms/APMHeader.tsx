import React from "react";
import { AlertCircle, Zap, TrendingUp, Activity } from "lucide-react";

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
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
      {/* Endpoints Críticos */}
      <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
              Críticos
            </p>
            <p className="text-4xl font-bold text-text">{summary.critical}</p>
            <p className="text-xs text-textDim mt-1">endpoints com problemas</p>
          </div>
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#fee2e2" }}
          >
            <AlertCircle size={24} style={{ color: "#dc2626" }} />
          </div>
        </div>
      </div>

      {/* Endpoints com Alerta */}
      <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
              Alertas
            </p>
            <p className="text-4xl font-bold text-text">{summary.warning}</p>
            <p className="text-xs text-textDim mt-1">endpoints em risco</p>
          </div>
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#fef3c7" }}
          >
            <TrendingUp size={24} style={{ color: "#d97706" }} />
          </div>
        </div>
      </div>

      {/* Latência Média */}
      <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
              Latência Média
            </p>
            <p className="text-4xl font-bold text-text">{summary.avgLatency}ms</p>
            <p className="text-xs text-textDim mt-1">tempo de resposta</p>
          </div>
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#e0e7ff" }}
          >
            <Zap size={24} style={{ color: "#7259FD" }} />
          </div>
        </div>
      </div>

      {/* Taxa de Erro Média */}
      <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-textDim uppercase font-bold tracking-widest mb-2">
              Taxa de Erro Média
            </p>
            <p className="text-4xl font-bold text-text">{summary.avgErrorRate.toFixed(2)}%</p>
            <p className="text-xs text-textDim mt-1">entre todos endpoints</p>
          </div>
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#f0fdf4" }}
          >
            <Activity size={24} style={{ color: "#10b981" }} />
          </div>
        </div>
      </div>
    </div>
  );
};