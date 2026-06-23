import type { Log } from "../interfaces/DashboardMetrics";

//função para calcular Total de Eventos: Soma de todos os logs.
export const calculateTotalEvents = (logs: Log[]): number => {
  return logs.length;
};

//função para calcular Taxa de Erro: % de logs de erro em relação ao total (Ex: "1.2%").
export const calculateErrorRate = (logs: Log[]): string => {
  if (logs.length === 0) return "0%";
  const errorCount = logs.filter(
    (log) => log.level.toLowerCase() === "error",
  ).length;
  const errorRate = (errorCount / logs.length) * 100;
  return `${errorRate.toFixed(2)}%`;
};

//função para calcular Latência Média (P95): O tempo médio de resposta do backend (Ex: "240ms").
export const calculateAverageLatency = (logs: Log[]): string => {
  if (logs.length === 0) return "0ms";

  // Ajustado para 'durationMs' que é o que seu SDK envia!
  const latencies = logs
    .map((log) => log.metadata?.durationMs || 0)
    .filter((duration) => duration > 0);

  if (latencies.length === 0) return "0ms";

  latencies.sort((a, b) => a - b);
  const p95Index = Math.ceil(0.95 * latencies.length) - 1;
  return `${latencies[p95Index].toFixed(0)}ms`;
};

/**
 * Calcula a variação percentual entre dois valores
 */
export const calculatePercentChange = (
  previous: number,
  current: number,
): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

/**
 * Calcula a variação de eventos totais
 */
export const calculateTotalEventsChange = (
  previousLogs: Log[],
  currentLogs: Log[],
): number => {
  const previousTotal = calculateTotalEvents(previousLogs);
  const currentTotal = calculateTotalEvents(currentLogs);
  return calculatePercentChange(previousTotal, currentTotal);
};

/**
 * Calcula a variação da taxa de erro
 */
export const calculateErrorRateChange = (
  previousLogs: Log[],
  currentLogs: Log[],
): number => {
  const previousRate = parseFloat(calculateErrorRate(previousLogs)) || 0;
  const currentRate = parseFloat(calculateErrorRate(currentLogs)) || 0;
  return calculatePercentChange(previousRate, currentRate);
};

/**
 * Calcula a variação da latência
 */
export const calculateLatencyChange = (
  previousLogs: Log[],
  currentLogs: Log[],
): number => {
  const previousLatency =
    parseFloat(calculateAverageLatency(previousLogs)) || 0;
  const currentLatency = parseFloat(calculateAverageLatency(currentLogs)) || 0;
  return calculatePercentChange(previousLatency, currentLatency);
};

/**
 * Calcula a variação de sessões ativas
 */
export const calculateSessionsChange = (
  previousLogs: Log[],
  currentLogs: Log[],
): number => {
  const previousSessions = previousLogs.filter(
    (l) => l.metadata?.type === "browser-telemetry",
  ).length;
  const currentSessions = currentLogs.filter(
    (l) => l.metadata?.type === "browser-telemetry",
  ).length;
  return calculatePercentChange(previousSessions, currentSessions);
};

/**
 * Calcula o tráfego (número de requests por minuto)
 */
export const calculateTraffic = (logs: Log[]): number => {
  if (logs.length === 0) return 0;
  const now = new Date();
  const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);
  const recentLogs = logs.filter(
    (log) => new Date(log.timestamp) >= oneMinuteAgo,
  );
  return recentLogs.length;
};

/**
 * Retorna histórico de latência P95 ao longo do tempo
 */
export const getLatencyHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): Array<{ time: string; value: number }> => {
  if (logs.length === 0) return [];

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: number[] } = {};

  logs.forEach((log) => {
    const timestamp = new Date(log.timestamp);
    const timeKey = showDate 
      ? `${timestamp.getDate().toString().padStart(2, '0')}/${(timestamp.getMonth() + 1).toString().padStart(2, '0')} ${timestamp.getHours().toString().padStart(2, '0')}:${timestamp.getMinutes().toString().padStart(2, '0')}`
      : timestamp.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });

    if (!timeGroups[timeKey]) {
      timeGroups[timeKey] = [];
    }

    const latency = log.metadata?.durationMs || 0;
    if (latency > 0) {
      timeGroups[timeKey].push(latency);
    }
  });

  const history = Object.entries(timeGroups)
    .map(([time, latencies]) => {
      if (latencies.length === 0) return null;

      latencies.sort((a, b) => a - b);
      const p95Index = Math.ceil(0.95 * latencies.length) - 1;
      const p95Value = latencies[p95Index] || 0;

      return {
        time,
        value: Math.round(p95Value),
      };
    })
    .filter((item): item is { time: string; value: number } => item !== null)
    .sort((a, b) => {
      try {
        let timeA: number;
        let timeB: number;
        if (showDate) {
          const [datePartA, timePartA] = a.time.split(" ");
          const [dayA, monthA] = datePartA.split("/").map(Number);
          const [hourA, minuteA] = timePartA.split(":").map(Number);
          timeA = new Date(2026, monthA - 1, dayA, hourA, minuteA).getTime();

          const [datePartB, timePartB] = b.time.split(" ");
          const [dayB, monthB] = datePartB.split("/").map(Number);
          const [hourB, minuteB] = timePartB.split(":").map(Number);
          timeB = new Date(2026, monthB - 1, dayB, hourB, minuteB).getTime();
        } else {
          timeA = new Date(`1970-01-01 ${a.time}`).getTime();
          timeB = new Date(`1970-01-01 ${b.time}`).getTime();
        }
        return timeA - timeB;
      } catch {
        return 0;
      }
    });

  return history;
};

/**
 * Retorna histórico de taxa de erro ao longo do tempo
 */
export const getErrorRateHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): Array<{ time: string; value: number }> => {
  if (logs.length === 0) return [];

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: { total: number; errors: number } } = {};

  logs.forEach((log) => {
    const timestamp = new Date(log.timestamp);
    const timeKey = showDate 
      ? `${timestamp.getDate().toString().padStart(2, '0')}/${(timestamp.getMonth() + 1).toString().padStart(2, '0')} ${timestamp.getHours().toString().padStart(2, '0')}:${timestamp.getMinutes().toString().padStart(2, '0')}`
      : timestamp.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });

    if (!timeGroups[timeKey]) {
      timeGroups[timeKey] = { total: 0, errors: 0 };
    }

    timeGroups[timeKey].total++;

    if (log.level.toLowerCase() === "error") {
      timeGroups[timeKey].errors++;
    }
  });

  const history = Object.entries(timeGroups)
    .map(([time, { total, errors }]) => {
      const errorRate = total > 0 ? (errors / total) * 100 : 0;

      return {
        time,
        value: Math.round(errorRate * 100) / 100,
      };
    })
    .sort((a, b) => {
      try {
        let timeA: number;
        let timeB: number;
        if (showDate) {
          const [datePartA, timePartA] = a.time.split(" ");
          const [dayA, monthA] = datePartA.split("/").map(Number);
          const [hourA, minuteA] = timePartA.split(":").map(Number);
          timeA = new Date(2026, monthA - 1, dayA, hourA, minuteA).getTime();

          const [datePartB, timePartB] = b.time.split(" ");
          const [dayB, monthB] = datePartB.split("/").map(Number);
          const [hourB, minuteB] = timePartB.split(":").map(Number);
          timeB = new Date(2026, monthB - 1, dayB, hourB, minuteB).getTime();
        } else {
          timeA = new Date(`1970-01-01 ${a.time}`).getTime();
          timeB = new Date(`1970-01-01 ${b.time}`).getTime();
        }
        return timeA - timeB;
      } catch {
        return 0;
      }
    });

  return history;
};

/**
 * Retorna histórico de tráfego (volume de requests) ao longo do tempo
 */
export const getTrafficHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): Array<{ time: string; value: number }> => {
  if (logs.length === 0) return [];

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: number } = {};

  logs.forEach((log) => {
    const timestamp = new Date(log.timestamp);
    const timeKey = showDate 
      ? `${timestamp.getDate().toString().padStart(2, '0')}/${(timestamp.getMonth() + 1).toString().padStart(2, '0')} ${timestamp.getHours().toString().padStart(2, '0')}:${timestamp.getMinutes().toString().padStart(2, '0')}`
      : timestamp.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });

    if (!timeGroups[timeKey]) {
      timeGroups[timeKey] = 0;
    }

    timeGroups[timeKey]++;
  });

  const history = Object.entries(timeGroups)
    .map(([time, count]) => ({
      time,
      value: count,
    }))
    .sort((a, b) => {
      try {
        let timeA: number;
        let timeB: number;
        if (showDate) {
          const [datePartA, timePartA] = a.time.split(" ");
          const [dayA, monthA] = datePartA.split("/").map(Number);
          const [hourA, minuteA] = timePartA.split(":").map(Number);
          timeA = new Date(2026, monthA - 1, dayA, hourA, minuteA).getTime();

          const [datePartB, timePartB] = b.time.split(" ");
          const [dayB, monthB] = datePartB.split("/").map(Number);
          const [hourB, minuteB] = timePartB.split(":").map(Number);
          timeB = new Date(2026, monthB - 1, dayB, hourB, minuteB).getTime();
        } else {
          timeA = new Date(`1970-01-01 ${a.time}`).getTime();
          timeB = new Date(`1970-01-01 ${b.time}`).getTime();
        }
        return timeA - timeB;
      } catch {
        return 0;
      }
    });

  return history;
};
