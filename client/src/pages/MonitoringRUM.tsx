import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Log } from "../interfaces/DashboardMetrics";

import {
  getRUMMetrics,
  getPageLoadTimeHistory,
  getTTIHistory,
  getJSErrorRateHistory,
  getSlowestPages,
  getDeviceBreakdown,
  type RUMMetrics,
  type TimeSeriesData,
  type PageMetrics,
} from "../services/rum";
import { generateInsights, type Insight } from "../services/insights";
import { Header } from "../components/organisms";
import { MetricLineChart } from "../components/organisms/MetricLineChart";
import { InsightCard } from "../components/organisms/InsightCard";
import { Activity, Clock, AlertCircle, Smartphone, HelpCircle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const MonitoringRUM = () => {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [logs, setLogs] = useState<Log[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [metrics, setMetrics] = useState<RUMMetrics | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loadTimeHistory, setLoadTimeHistory] = useState<TimeSeriesData[]>([]);
  const [ttiHistory, setTTIHistory] = useState<TimeSeriesData[]>([]);
  const [errorRateHistory, setErrorRateHistory] = useState<TimeSeriesData[]>([]);
  const [slowestPages, setSlowestPages] = useState<PageMetrics[]>([]);
  const [deviceBreakdown, setDeviceBreakdown] = useState<any>(null);

  const [showLoadTimeHelp, setShowLoadTimeHelp] = useState(false);
  const [showTtiHelp, setShowTtiHelp] = useState(false);
  const [showErrorHelp, setShowErrorHelp] = useState(false);

  const [timeFilter, setTimeFilter] = useState("all");

  const getFilteredLogs = () => {
    if (timeFilter === "all") return logs;
    const now = new Date();
    let limit = now.getTime();
    if (timeFilter === "15m") {
      limit -= 15 * 60 * 1000;
    } else if (timeFilter === "1h") {
      limit -= 60 * 60 * 1000;
    } else if (timeFilter === "24h") {
      limit -= 24 * 60 * 60 * 1000;
    }
    return logs.filter((log) => new Date(log.timestamp).getTime() >= limit);
  };

  const filteredLogs = getFilteredLogs();

  console.log('[MonitoringRUM] Montado com projectId:', projectId);

  const fetchProjectName = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/projects/${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json();
      if (data.name) {
        setProjectName(data.name.toUpperCase());
      }


    } catch (err) {
      console.error("Erro ao buscar nome do projeto", err);
    }
  };

  const fetchLogs = async () => {
    try {
      console.log('[MonitoringRUM] Fetching logs para projectId:', projectId);
      const response = await fetch(`http://localhost:3001/logs/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      console.log('[MonitoringRUM] Logs retornados da API:', data.length, 'logs', data.slice(0, 3));
      if (Array.isArray(data)) {
        setLogs(data);
      }
    } catch (err) {
      console.error("Erro ao buscar logs da API", err);
    }
  };

  useEffect(() => {
    fetchProjectName();
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [projectId, token]);

  // Calcular métricas RUM
  useEffect(() => {
    console.log('[MonitoringRUM] Recalculating metrics com', filteredLogs.length, 'logs, filtro:', timeFilter);
    const rumMetrics = getRUMMetrics(filteredLogs);
    console.log('[MonitoringRUM] Metrics calculadas:', rumMetrics);
    setMetrics(rumMetrics);

    // Gerar insights baseado nas métricas
    const generatedInsights = generateInsights(rumMetrics);
    setInsights(generatedInsights);

    setLoadTimeHistory(getPageLoadTimeHistory(filteredLogs, timeFilter));
    setTTIHistory(getTTIHistory(filteredLogs, timeFilter));
    setErrorRateHistory(getJSErrorRateHistory(filteredLogs, timeFilter));
    setSlowestPages(getSlowestPages(filteredLogs));
    setDeviceBreakdown(getDeviceBreakdown(filteredLogs));
  }, [logs, timeFilter]);

  const getStatusColor = (
    value: number,
    thresholds: { good: number; medium: number },
  ): "good" | "medium" | "bad" => {
    if (value <= thresholds.good) return "good";
    if (value <= thresholds.medium) return "medium";
    return "bad";
  };

  const getStatusDot = (status: "good" | "medium" | "bad") => {
    switch (status) {
      case "good":
        return <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-[0_0_8px_#10b981]" />;
      case "medium":
        return <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-[0_0_8px_#f59e0b]" />;
      case "bad":
        return <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shadow-[0_0_8px_#ef4444]" />;
    }
  };

  const loadTimeStatus = getStatusColor(metrics?.avgPageLoadTime || 0, {
    good: 2000,
    medium: 3500,
  });
  const ttiStatus = getStatusColor(metrics?.avgTTI || 0, {
    good: 1500,
    medium: 3000,
  });
  const errorStatus = getStatusColor(metrics?.errorRate || 0, {
    good: 0.5,
    medium: 2,
  });

  const healthScore = metrics
    ? Math.round(
        100 -
          (metrics.avgPageLoadTime / 50 +
            metrics.avgTTI / 40 +
            metrics.errorRate * 10) /
            3,
      )
    : 100;

  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-bg text-text font-inter">
      <div className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0" />

      <Header
        projectName={projectName}
        healthScore={String(Math.max(0, healthScore))}
        timeFilter={timeFilter}
        onTimeFilterChange={setTimeFilter}
      />

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 relative z-10">
        {/* Tempo de Carregamento */}
        <div
          onClick={() => setShowLoadTimeHelp(!showLoadTimeHelp)}
          className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-primary/50 hover:bg-card/90 transition-all select-none relative group h-[180px] flex flex-col justify-between"
        >
          <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-primary transition-colors" size={16} />
          {showLoadTimeHelp ? (
            <div className="flex flex-col justify-between h-full">
              <p className="text-xs font-semibold text-primary">Tempo de Carregamento (P95)</p>
              <p className="text-[10px] leading-relaxed text-textDim mt-2">
                O percentil 95 indica o tempo máximo que 95% dos usuários levaram para ter a página totalmente carregada. Útil para identificar lentidões reais.
              </p>
              <span className="text-[9px] text-primary/75 mt-auto">Clique para voltar</span>
            </div>
          ) : (
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-textDim text-sm">Tempo de Carregamento</p>
                  <p className="text-4xl font-bold text-primary mt-2">
                    {metrics?.avgPageLoadTime || 0}
                    <span className="text-lg">ms</span>
                  </p>
                  <p className="text-xs text-textDim mt-1">(P95)</p>
                </div>
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "var(--color-primary)20" }}
                >
                  <Clock size={24} style={{ color: "var(--color-primary)" }} />
                </div>
              </div>
              <p className="text-xl flex items-center gap-2">
                {getStatusDot(loadTimeStatus)}
                <span
                  style={{
                    color:
                      loadTimeStatus === "good"
                        ? "#10b981"
                        : loadTimeStatus === "medium"
                          ? "#d97706"
                          : "#dc2626",
                  }}
                >
                  {loadTimeStatus === "good"
                    ? "Bom"
                    : loadTimeStatus === "medium"
                      ? "Médio"
                      : "Ruim"}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Time to Interactive */}
        <div
          onClick={() => setShowTtiHelp(!showTtiHelp)}
          className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-success/50 hover:bg-card/90 transition-all select-none relative group h-[180px] flex flex-col justify-between"
        >
          <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-success transition-colors" size={16} />
          {showTtiHelp ? (
            <div className="flex flex-col justify-between h-full">
              <p className="text-xs font-semibold text-success">Tempo até Interagir (TTI)</p>
              <p className="text-[10px] leading-relaxed text-textDim mt-2">
                Mede o tempo necessário para que a página esteja carregada e apta a responder de forma rápida e estável a cliques e interações dos usuários.
              </p>
              <span className="text-[9px] text-success/75 mt-auto">Clique para voltar</span>
            </div>
          ) : (
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-textDim text-sm">Tempo até Interagir</p>
                  <p className="text-4xl font-bold text-success mt-2">
                    {metrics?.avgTTI || 0}
                    <span className="text-lg">ms</span>
                  </p>
                  <p className="text-xs text-textDim mt-1">(TTI)</p>
                </div>
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "var(--color-success)20" }}
                >
                  <Activity size={24} style={{ color: "var(--color-success)" }} />
                </div>
              </div>
              <p className="text-xl flex items-center gap-2">
                {getStatusDot(ttiStatus)}
                <span
                  style={{
                    color:
                      ttiStatus === "good"
                        ? "#10b981"
                        : ttiStatus === "medium"
                          ? "#d97706"
                          : "#dc2626",
                  }}
                >
                  {ttiStatus === "good"
                    ? "Bom"
                    : ttiStatus === "medium"
                      ? "Médio"
                      : "Ruim"}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Erros JS */}
        <div
          onClick={() => setShowErrorHelp(!showErrorHelp)}
          className="bg-card border border-border rounded-3xl p-6 shadow-xl cursor-help hover:border-error/50 hover:bg-card/90 transition-all select-none relative group h-[180px] flex flex-col justify-between"
        >
          <HelpCircle className="absolute top-3 right-3 text-textDim/30 group-hover:text-error transition-colors" size={16} />
          {showErrorHelp ? (
            <div className="flex flex-col justify-between h-full">
              <p className="text-xs font-semibold text-error">Erros JavaScript</p>
              <p className="text-[10px] leading-relaxed text-textDim mt-2">
                Representa a taxa percentual de acessos que dispararam algum erro de script JS em tempo de execução no navegador.
              </p>
              <span className="text-[9px] text-error/75 mt-auto">Clique para voltar</span>
            </div>
          ) : (
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-textDim text-sm">Erros JavaScript</p>
                  <p className="text-4xl font-bold text-error mt-2">
                    {metrics?.errorRate || 0}
                    <span className="text-lg">%</span>
                  </p>
                  <p className="text-xs text-textDim mt-1">
                    ({metrics?.jsErrorCount || 0} erros)
                  </p>
                </div>
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "var(--color-error)20" }}
                >
                  <AlertCircle size={24} style={{ color: "var(--color-error)" }} />
                </div>
              </div>
              <p className="text-xl flex items-center gap-2">
                {getStatusDot(errorStatus)}
                <span
                  style={{
                    color:
                      errorStatus === "good"
                        ? "#10b981"
                        : errorStatus === "medium"
                          ? "#d97706"
                          : "#dc2626",
                  }}
                >
                  {errorStatus === "good"
                    ? "Bom"
                    : errorStatus === "medium"
                      ? "Médio"
                      : "Ruim"}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Seletor de Período Temporal acima dos Gráficos */}
      <div className="flex justify-end mb-6 relative z-10">
        <div className="flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-2xl shadow-md">
          <span className="text-xs font-semibold text-textDim uppercase tracking-wider">Período:</span>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="bg-bg text-text text-sm font-semibold border-none focus:outline-none cursor-pointer rounded-lg px-2 py-1"
          >
            <option value="all">Todo o tempo</option>
            <option value="24h">Últimas 24h</option>
            <option value="1h">Última 1h</option>
            <option value="15m">Últimos 15 min</option>
          </select>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 relative z-10">
        {/* Gráfico 1: Tempo de Carregamento */}
        <MetricLineChart
          title="Tempo de Carregamento"
          description="Evolução nas últimas 24h"
          data={loadTimeHistory}
          unit="ms"
          icon={Clock}
          color="var(--color-primary)"
          colorHex="#7259FD"
          yAxisLabel="ms"
        />

        {/* Gráfico 2: TTI */}
        <MetricLineChart
          title="Tempo até Interagir"
          description="Evolução nas últimas 24h"
          data={ttiHistory}
          unit="ms"
          icon={Activity}
          color="var(--color-success)"
          colorHex="#10b981"
          yAxisLabel="ms"
        />
      </div>

      <div className="mb-8 relative z-10">
        {/* Gráfico 3: Taxa de Erro */}
        <MetricLineChart
          title="Taxa de Erros JS"
          description="Evolução nas últimas 24h"
          data={errorRateHistory}
          unit="%"
          icon={AlertCircle}
          color="var(--color-error)"
          colorHex="#ef4444"
          yAxisLabel="%"
        />
      </div>

       {/* Insights */}
      {insights.length > 0 && (
        <div className="mb-8 relative z-10">
          <h2 className="text-2xl font-bold text-text mb-4">Insights</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {insights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
          </div>
        </div>
      )}

      {/* Páginas Mais Lentas */}
      <div className="bg-card border border-border rounded-3xl overflow-hidden relative z-10 shadow-xl mb-8">
        <div className="p-6 border-b border-border">
          <h3 className="text-xl font-bold text-text">Páginas Mais Lentas</h3>
        </div>

        {slowestPages.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-bg/50">
                <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
                  Página
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
                  Tempo Médio
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
                  Erros
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
                  Acessos
                </th>
              </tr>
            </thead>
            <tbody>
              {slowestPages.map((page) => (
                <tr
                  key={page.url}
                  className="border-b border-border hover:bg-bg/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm">
                    <code className="bg-bg border border-border rounded px-2 py-1 text-text text-xs">
                      {page.url}
                    </code>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className="font-semibold"
                      style={{
                        color:
                          page.avgLoadTime <= 2000
                            ? "#10b981"
                            : page.avgLoadTime <= 3500
                              ? "#d97706"
                              : "#dc2626",
                      }}
                    >
                      {page.avgLoadTime}ms
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="text-textDim">
                      {page.errorRate.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text font-semibold">
                    {page.accesses}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center">
            <p className="text-textDim">Sem dados de páginas</p>
          </div>
        )}
      </div>

      {/* Gráfico Pizza de Dispositivos */}
      {deviceBreakdown && deviceBreakdown.total > 0 && (
        <div className="bg-card border border-border rounded-3xl p-6 relative z-10 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-text">Dispositivos</h3>
              <p className="text-textDim text-sm mt-1">
                Total: {deviceBreakdown.total} sessões
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "var(--color-primary)20" }}
            >
              <Smartphone
                size={24}
                style={{ color: "var(--color-primary)" }}
              />
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={deviceBreakdown.data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {deviceBreakdown.data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default MonitoringRUM;
