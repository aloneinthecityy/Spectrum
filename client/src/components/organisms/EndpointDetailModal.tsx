import React, { useState } from "react";
import { X, Zap, AlertTriangle, HelpCircle } from "lucide-react";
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
  const [showLatInfo, setShowLatInfo] = useState(false);
  const [showErrInfo, setShowErrInfo] = useState(false);
  const [showVolInfo, setShowVolInfo] = useState(false);
  const [showStatInfo, setShowStatInfo] = useState(false);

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
            <p className="text-textDim text-sm mt-1">
              Último registro em: {new Date(endpoint.lastUpdated).toLocaleString("pt-BR")}
            </p>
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
            {/* Latência P95 Geral */}
            <div
              onClick={() => setShowLatInfo(!showLatInfo)}
              className="bg-bg/50 border border-border rounded-lg p-4 cursor-help hover:border-primary/50 hover:bg-bg/80 transition-all select-none relative group h-[115px] flex flex-col justify-between"
            >
              <HelpCircle className="absolute top-2 right-2 text-textDim/30 group-hover:text-primary transition-colors" size={14} />
              {showLatInfo ? (
                <div className="flex flex-col justify-between h-full">
                  <p className="text-[11px] font-semibold text-primary">O que é Latência P95?</p>
                  <p className="text-[9px] leading-tight text-textDim mt-1">
                    Ordena os tempos de resposta do menor ao maior e extrai o valor na posição 95%. Evita que médias mascarem lentidões.
                  </p>
                  <span className="text-[8px] text-primary/75 mt-auto">Clique para voltar</span>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <p className="text-textDim text-sm">Latência P95 Geral</p>
                    <p className="text-2xl font-bold text-primary mt-1">{endpoint.latencyP95}ms</p>
                  </div>
                  <p className="text-[10px] text-textDim">95% das respostas foram mais rápidas</p>
                </div>
              )}
            </div>

            {/* Taxa de Erro Geral */}
            <div
              onClick={() => setShowErrInfo(!showErrInfo)}
              className="bg-bg/50 border border-border rounded-lg p-4 cursor-help hover:border-error/50 hover:bg-bg/80 transition-all select-none relative group h-[115px] flex flex-col justify-between"
            >
              <HelpCircle className="absolute top-2 right-2 text-textDim/30 group-hover:text-error transition-colors" size={14} />
              {showErrInfo ? (
                <div className="flex flex-col justify-between h-full">
                  <p className="text-[11px] font-semibold text-error">O que é Taxa de Erro?</p>
                  <p className="text-[9px] leading-tight text-textDim mt-1">
                    Percentual de requisições com status ERROR sobre o total acumulado. Mede a estabilidade e confiabilidade do endpoint.
                  </p>
                  <span className="text-[8px] text-error/75 mt-auto">Clique para voltar</span>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <p className="text-textDim text-sm">Taxa de Erro Geral</p>
                    <p className="text-2xl font-bold text-error mt-1">{endpoint.errorRate.toFixed(2)}%</p>
                  </div>
                  <p className="text-[10px] text-textDim">Média de todas as requisições</p>
                </div>
              )}
            </div>

            {/* Volume Total (24h) */}
            <div
              onClick={() => setShowVolInfo(!showVolInfo)}
              className="bg-bg/50 border border-border rounded-lg p-4 cursor-help hover:border-success/50 hover:bg-bg/80 transition-all select-none relative group h-[115px] flex flex-col justify-between"
            >
              <HelpCircle className="absolute top-2 right-2 text-textDim/30 group-hover:text-success transition-colors" size={14} />
              {showVolInfo ? (
                <div className="flex flex-col justify-between h-full">
                  <p className="text-[11px] font-semibold text-success">O que é Volume Total?</p>
                  <p className="text-[9px] leading-tight text-textDim mt-1">
                    Contagem de todas as requisições recebidas pelo endpoint nas últimas 24 horas. Mede a carga e a popularidade da rota.
                  </p>
                  <span className="text-[8px] text-success/75 mt-auto">Clique para voltar</span>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <p className="text-textDim text-sm">Volume Total (24h)</p>
                    <p className="text-2xl font-bold text-success mt-1">{endpoint.requestsLast24h}</p>
                  </div>
                  <p className="text-[10px] text-textDim">Total de requisições nas últimas 24h</p>
                </div>
              )}
            </div>

            {/* Status de Saúde */}
            <div
              onClick={() => setShowStatInfo(!showStatInfo)}
              className="bg-bg/50 border border-border rounded-lg p-4 cursor-help hover:border-textDim/50 hover:bg-bg/80 transition-all select-none relative group h-[115px] flex flex-col justify-between"
            >
              <HelpCircle className="absolute top-2 right-2 text-textDim/30 group-hover:text-text transition-colors" size={14} />
              {showStatInfo ? (
                <div className="flex flex-col justify-between h-full">
                  <p className="text-[11px] font-semibold text-text">O que é Saúde?</p>
                  <div className="text-[8px] leading-tight space-y-0.5 text-textDim mt-1">
                    <p><span className="text-red-500 font-bold">🔴 Crítico:</span> Erro &gt; 5% ou P95 &gt; 1000ms</p>
                    <p><span className="text-amber-500 font-bold">🟡 Alerta:</span> Erro 1-5% ou P95 500-1000ms</p>
                    <p><span className="text-emerald-500 font-bold">🟢 Saudável:</span> Abaixo desses limites</p>
                  </div>
                  <span className="text-[8px] text-textDim/75 mt-auto">Clique para voltar</span>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <p className="text-textDim text-sm">Status de Saúde</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`w-3 h-3 rounded-full ${
                          endpoint.severity === "critical"
                            ? "bg-red-500"
                            : endpoint.severity === "warning"
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                      />
                      <span
                        className="text-lg font-bold uppercase tracking-tight"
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
                          ? "Crítico"
                          : endpoint.severity === "warning"
                            ? "Alerta"
                            : "Saudável"}
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-textDim">Calculado por erros e latência P95</p>
                </div>
              )}
            </div>
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de Latência */}
            <MetricLineChart
              title="Latência (P95)"
              description="Evolução da latência ao longo do tempo"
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
              description="Evolução da taxa de erro ao longo do tempo"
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
                  {latencyHistory.length} minutos com atividades registradas.{" "}
                  {Math.max(...latencyHistory.map((h) => h.value)) >
                  Math.min(...latencyHistory.map((h) => h.value)) * 2 ? (
                    <span className="text-warning font-medium">
                      Variação alta detectada - pode indicar picos de carga
                    </span>
                  ) : (
                    <span className="text-success font-medium">Padrão estável</span>
                  )}
                </p>
              )}

              {errorHistory.length > 0 && Math.max(...errorHistory.map((h) => h.value)) > 0 && (
                <p>
                  <span className="text-text font-semibold">• Erros:</span> A taxa de erros atingiu um pico de{" "}
                  {Math.max(...errorHistory.map((h) => h.value)).toFixed(2)}% em um único minuto.{" "}
                  {Math.max(...errorHistory.map((h) => h.value)) > 5 ? (
                    <span className="text-error font-medium">Pico crítico</span>
                  ) : Math.max(...errorHistory.map((h) => h.value)) > 1 ? (
                    <span className="text-warning font-medium">Pico elevado</span>
                  ) : (
                    <span className="text-success font-medium">Dentro do esperado</span>
                  )}
                </p>
              )}

              {errorHistory.length === 0 || Math.max(...errorHistory.map((h) => h.value)) === 0 && (
                <p>
                  <span className="text-text font-semibold">• Erros:</span>
                  <span className="text-success ml-2 font-medium">Nenhum erro registrado</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
