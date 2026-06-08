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
  const [timeFilter] = useState("Últimas 24h"); //OLHAR DEPOIS!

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

  const totalEvents = calculateTotalEvents(logs);
  const totalEventsChange = calculateTotalEventsChange(previousLogs, logs);
  const errorRateChange = calculateErrorRateChange(previousLogs, logs);
  const latencyChange = calculateLatencyChange(previousLogs, logs);
  const sessionsChange = calculateSessionsChange(previousLogs, logs);
  const errorRate = calculateErrorRate(logs);
  const p95Latency = calculateAverageLatency(logs);
  const traffic = calculateTraffic(logs);

  // Históricos para os gráficos
  const latencyHistory = getLatencyHistory(logs);
  const errorRateHistory = getErrorRateHistory(logs);
  const trafficHistory = getTrafficHistory(logs);

  const healthScore =
    logs.length > 0 ? (100 - parseFloat(errorRate)).toFixed(0) : "100";

  return (
    <DashboardTemplate
      projectName={projectName}
      healthScore={healthScore}
      timeFilter={timeFilter}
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
