import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Log } from "../interfaces/DashboardMetrics";
import {
  calculateTotalEvents,
  calculateErrorRate,
  calculateAverageLatency,
  calculateTotalEventsChange,
  calculateErrorRateChange,
  calculateLatencyChange,
  calculateSessionsChange,
  calculateTraffic,
  getLatencyHistory,
  getErrorRateHistory,
  getTrafficHistory,
} from "../services/dashboard";
import { DashboardTemplate } from "../components/templates/DashboardTemplate";

const Dashboard = () => {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [logs, setLogs] = useState<Log[]>([]);
  const [previousLogs, setPreviousLogs] = useState<Log[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [timeFilter, setTimeFilter] = useState("all");

  const getFilteredLogs = (logsList: Log[]) => {
    if (timeFilter === "all") return logsList;
    const now = new Date();
    let limit = now.getTime();
    if (timeFilter === "15m") {
      limit -= 15 * 60 * 1000;
    } else if (timeFilter === "1h") {
      limit -= 60 * 60 * 1000;
    } else if (timeFilter === "24h") {
      limit -= 24 * 60 * 60 * 1000;
    }
    return logsList.filter((log) => new Date(log.timestamp).getTime() >= limit);
  };

  const filteredLogs = getFilteredLogs(logs);
  const previousFilteredLogs = getFilteredLogs(previousLogs);

  const fetchProjectName = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/projects/${projectId}`, // porta onde a api de ingestao dos dados dos sdks tá rodando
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
        setPreviousLogs(logs); // Guarda os logs atuais como anteriores
        setLogs(data); // Atualiza com novos logs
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

  const totalEvents = calculateTotalEvents(filteredLogs);
  const totalEventsChange = calculateTotalEventsChange(previousFilteredLogs, filteredLogs);
  const errorRateChange = calculateErrorRateChange(previousFilteredLogs, filteredLogs);
  const latencyChange = calculateLatencyChange(previousFilteredLogs, filteredLogs);
  const sessionsChange = calculateSessionsChange(previousFilteredLogs, filteredLogs);
  const errorRate = calculateErrorRate(filteredLogs);
  const p95Latency = calculateAverageLatency(filteredLogs);
  const traffic = calculateTraffic(filteredLogs);

  // Históricos para os gráficos (filtrados e parametrizados)
  const latencyHistory = getLatencyHistory(filteredLogs, timeFilter);
  const errorRateHistory = getErrorRateHistory(filteredLogs, timeFilter);
  const trafficHistory = getTrafficHistory(filteredLogs, timeFilter);

  const healthScore =
    filteredLogs.length > 0 ? (100 - parseFloat(errorRate)).toFixed(0) : "100";



  return (
    <DashboardTemplate
      projectName={projectName}
      healthScore={healthScore}
      timeFilter={timeFilter}
      onTimeFilterChange={setTimeFilter}
      totalEvents={totalEvents}
      errorRate={errorRate}
      p95Latency={p95Latency}
      totalEventsChange={totalEventsChange}
      errorRateChange={errorRateChange}
      latencyChange={latencyChange}
      sessionsChange={sessionsChange}
      traffic={traffic}
      latencyHistory={latencyHistory}
      errorRateHistory={errorRateHistory}
      trafficHistory={trafficHistory}
    />
  );
};

export default Dashboard;
