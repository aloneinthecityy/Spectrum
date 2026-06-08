import React from "react";
import { X, Zap, AlertTriangle } from "lucide-react";
import type { EndpointMetrics, TimeSeriesData } from "../../services/apm";
import { MetricLineChart } from "./MetricLineChart";

interface EndpointDetailModalProps {
  endpoint: EndpointMetrics | null;
  latencyHistory: TimeSeriesData[];
  errorHistory: TimeSeriesData[];
  onClose: () => void;
}

export const EndpointDetailModal: React.FC<EndpointDetailModalProps> = ({
  endpoint,
  latencyHistory,
  errorHistory,
  onClose,
}) => {
  if (!endpoint) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-bg border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text">
              {endpoint.method} {endpoint.route}
            </h2>
            <p className="text-textDim text-sm mt-1">Análise temporal - Últimas 24h</p>
          </div>
          <button
            onClick={onClose}
            className="text-textDim hover:text-text transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          {/* Métricas Resumidas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-bg/50 border border-border rounded-lg p-4">
              <p className="text-textDim text-sm">Latência P95</p>
              <p className="text-2xl font-bold text-primary mt-1">{endpoint.latencyP95}ms</p>
            </div>
            <div className="bg-bg/50 border border-border rounded-lg p-4">
              <p className="text-textDim text-sm">Taxa de Erro</p>
              <p className="text-2xl font-bold text-error mt-1">{endpoint.errorRate.toFixed(2)}%</p>
            </div>
            <div className="bg-bg/50 border border-border rounded-lg p-4">
              <p className="text-textDim text-sm">Total (24h)</p>
              <p className="text-2xl font-bold text-success mt-1">{endpoint.requestsLast24h}</p>
            </div>
            <div className="bg-bg/50 border border-border rounded-lg p-4">
              <p className="text-textDim text-sm">Status</p>
              <p
                className="text-2xl font-bold mt-1"
                style={{
                  color:
                    endpoint.severity === "critical"
                      ? "#dc2626"
                      : endpoint.severity === "warning"
                        ? "#d97706"
                        : "#10b981",
                }}
              >
                {endpoint.severity === "critical"
                  ? "🔴"
                  : endpoint.severity === "warning"
                    ? "🟡"
                    : "🟢"}
              </p>
            </div>
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de Latência */}
            <MetricLineChart
              title="Latência (P95)"
              description="Evolução da latência nas últimas 24h"
              data={latencyHistory}
              unit="ms"
              icon={Zap}
              color="var(--color-primary)"
              colorHex="#7259FD"
              yAxisLabel="ms"
            />

            {/* Gráfico de Taxa de Erro */}
            <MetricLineChart
              title="Taxa de Erro"
              description="Evolução da taxa de erro nas últimas 24h"
              data={errorHistory}
              unit="%"
              icon={AlertTriangle}
              color="var(--color-error)"
              colorHex="#ef4444"
              yAxisLabel="%"
            />
          </div>

          {/* Análise de Padrões */}
          <div className="bg-bg/50 border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-text mb-4">Análise de Padrões</h3>

            <div className="space-y-3 text-sm text-textDim">
              {latencyHistory.length > 0 && (
                <p>
                  <span className="text-text font-semibold">• Latência:</span> O endpoint teve{" "}
                  {latencyHistory.length} pontos de dados nas últimas 24h.
                  {Math.max(...latencyHistory.map((h) => h.value)) >
                  Math.min(...latencyHistory.map((h) => h.value)) * 2 ? (
                    <span className="text-warning ml-2">
                      ⚠️ Variação alta detectada - pode indicar picos de carga
                    </span>
                  ) : (
                    <span className="text-success ml-2">✓ Padrão estável</span>
                  )}
                </p>
              )}

              {errorHistory.length > 0 && Math.max(...errorHistory.map((h) => h.value)) > 0 && (
                <p>
                  <span className="text-text font-semibold">• Erros:</span> Taxa máxima de{" "}
                  {Math.max(...errorHistory.map((h) => h.value)).toFixed(2)}% detectada.
                  {Math.max(...errorHistory.map((h) => h.value)) > 5 ? (
                    <span className="text-error ml-2">🔴 Taxa crítica</span>
                  ) : Math.max(...errorHistory.map((h) => h.value)) > 1 ? (
                    <span className="text-warning ml-2">🟡 Taxa elevada</span>
                  ) : (
                    <span className="text-success ml-2">✓ Dentro do esperado</span>
                  )}
                </p>
              )}

              {errorHistory.length === 0 || Math.max(...errorHistory.map((h) => h.value)) === 0 && (
                <p>
                  <span className="text-text font-semibold">• Erros:</span>
                  <span className="text-success ml-2">✓ Nenhum erro registrado</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
