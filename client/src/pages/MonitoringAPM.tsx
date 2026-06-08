import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Log } from "../interfaces/DashboardMetrics";
import {
  getEndpointsMetrics,
  getAPMSummary,
  sortEndpoints,
  getEndpointLatencyTimeSeries,
  getEndpointErrorTimeSeries,
  type EndpointMetrics,
  type EndpointSortBy,
  type EndpointSeverity,
  type TimeSeriesData,
} from "../services/apm";
import { Header } from "../components/organisms";
import { EndpointsTableAPM } from "../components/organisms/EndpointsTableAPM";
import { APMHeader } from "../components/organisms/APMHeader";
import { EndpointDetailModal } from "../components/organisms/EndpointDetailModal";

const MonitoringAPM = () => {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [logs, setLogs] = useState<Log[]>([]);
  const [endpoints, setEndpoints] = useState<EndpointMetrics[]>([]);
  const [filteredEndpoints, setFilteredEndpoints] = useState<EndpointMetrics[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState<EndpointSeverity | "all">("all");
  const [sortBy, setSortBy] = useState<EndpointSortBy>("severity");
  const [projectName, setProjectName] = useState<string>("");
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointMetrics | null>(null);
  const [endpointLatencyHistory, setEndpointLatencyHistory] = useState<TimeSeriesData[]>([]);
  const [endpointErrorHistory, setEndpointErrorHistory] = useState<TimeSeriesData[]>([]);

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
      const response = await fetch(`http://localhost:3001/logs/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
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

  // Calcular endpoints a partir dos logs
  useEffect(() => {
    const allEndpoints = getEndpointsMetrics(logs);
    setEndpoints(allEndpoints);
  }, [logs]);

  // Aplicar filtros e busca
  useEffect(() => {
    let filtered = [...endpoints];

    // Filtro por severidade
    if (severityFilter !== "all") {
      filtered = filtered.filter((ep) => ep.severity === severityFilter);
    }

    // Busca por rota
    if (searchTerm) {
      filtered = filtered.filter((ep) =>
        ep.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ep.method.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Ordenar
    filtered = sortEndpoints(filtered, sortBy);

    setFilteredEndpoints(filtered);
  }, [endpoints, searchTerm, severityFilter, sortBy]);

  // Carregar históricos do endpoint selecionado
  useEffect(() => {
    if (selectedEndpoint) {
      const latencyHistory = getEndpointLatencyTimeSeries(
        logs,
        selectedEndpoint.route,
        selectedEndpoint.method,
      );
      const errorHistory = getEndpointErrorTimeSeries(
        logs,
        selectedEndpoint.route,
        selectedEndpoint.method,
      );

      setEndpointLatencyHistory(latencyHistory);
      setEndpointErrorHistory(errorHistory);
    }
  }, [selectedEndpoint, logs]);

  const handleSelectEndpoint = (endpoint: EndpointMetrics) => {
    setSelectedEndpoint(endpoint);
  };

  const summary = getAPMSummary(logs);
  const healthScore = logs.length > 0 ? (100 - summary.avgErrorRate).toFixed(0) : "100";

  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-bg text-text font-inter">
      <div className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0" />

      <Header
        projectName={projectName}
        healthScore={healthScore}
        timeFilter="Últimas 24h"
      />

      {/* APM Summary */}
      <APMHeader summary={summary} />

      {/* Filtros e Busca */}
      <div className="bg-card border border-border rounded-3xl p-6 mb-6 relative z-10 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Busca */}
          <input
            type="text"
            placeholder="Buscar por endpoint (rota ou método)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 rounded-lg bg-bg border border-border text-text placeholder-textDim focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* Filtro por Severidade */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as EndpointSeverity | "all")}
            className="px-4 py-2 rounded-lg bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Todos os Status</option>
            <option value="critical">🔴 Crítico</option>
            <option value="warning">🟡 Alerta</option>
            <option value="healthy">🟢 Saudável</option>
          </select>

          {/* Ordenação */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as EndpointSortBy)}
            className="px-4 py-2 rounded-lg bg-bg border border-border text-text focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="severity">Ordenar por Severidade</option>
            <option value="latency">Ordenar por Latência</option>
            <option value="errorRate">Ordenar por Taxa de Erro</option>
            <option value="volume">Ordenar por Volume</option>
          </select>
        </div>
      </div>

      {/* Tabela de Endpoints */}
      <EndpointsTableAPM endpoints={filteredEndpoints} onEndpointClick={handleSelectEndpoint} />

      {/* Modal de Detalhes do Endpoint */}
      <EndpointDetailModal
        endpoint={selectedEndpoint}
        latencyHistory={endpointLatencyHistory}
        errorHistory={endpointErrorHistory}
        onClose={() => setSelectedEndpoint(null)}
      />
    </div>
  );
};

export default MonitoringAPM;