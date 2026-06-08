import type { Log } from "../interfaces/DashboardMetrics";

/**
 * Tipo para severidade de um endpoint
 */
export type EndpointSeverity = "critical" | "warning" | "healthy";

/**
 * Tipo para ordenação de endpoints
 */
export type EndpointSortBy = "latency" | "errorRate" | "volume" | "severity";

/**
 * Métricas de um endpoint monitorado
 */
export interface EndpointMetrics {
  route: string;
  method: string;
  latencyP95: number; // ms
  latencyAvg: number; // ms
  errorRate: number; // %
  totalRequests: number;
  requestsPerMinute: number;
  requestsLast24h: number; // total de requests nas últimas 24h
  errorCount: number;
  severity: EndpointSeverity;
  lastUpdated: Date;
}

/**
 * Processa logs e retorna lista de endpoints monitorados com métricas
 */
export const getEndpointsMetrics = (logs: Log[]): EndpointMetrics[] => {
  if (logs.length === 0) return [];
  
  // Filtrar apenas logs da última hora e das últimas 24 horas
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Agrupar logs por rota e método
  const endpointGroups: {
    [key: string]: {
      logs: Log[];
      latencies: number[];
      errorCount: number;
      lastRequest: Date;
    };
  } = {};

  logs.forEach((log) => {
    const route = log.metadata?.route || "unknown";
    const method = log.metadata?.method || "GET";
    const key = `${method} ${route}`;

    if (!endpointGroups[key]) {
      endpointGroups[key] = {
        logs: [],
        latencies: [],
        errorCount: 0,
        lastRequest: new Date(log.timestamp),
      };
    }

    endpointGroups[key].logs.push(log);

    // Extrair latência
    const latency = log.metadata?.durationMs || 0;
    if (latency > 0) {
      endpointGroups[key].latencies.push(latency);
    }

    // Contar erros
    if (log.level.toLowerCase() === "error") {
      endpointGroups[key].errorCount++;
    }

    // Atualizar último request
    const logTime = new Date(log.timestamp);
    if (logTime > endpointGroups[key].lastRequest) {
      endpointGroups[key].lastRequest = logTime;
    }
  });

  // Calcular métricas para cada endpoint
  const metricsArray: EndpointMetrics[] = Object.entries(endpointGroups)
    .map(([key, data]) => {
      const [method, route] = key.split(" ");
      const totalRequests = data.logs.length;
      const errorRate = totalRequests > 0 ? (data.errorCount / totalRequests) * 100 : 0;

      // Calcular latência P95
      let latencyP95 = 0;
      if (data.latencies.length > 0) {
        data.latencies.sort((a, b) => a - b);
        const p95Index = Math.ceil(0.95 * data.latencies.length) - 1;
        latencyP95 = data.latencies[p95Index];
      }

      // Calcular latência média
      const latencyAvg =
        data.latencies.length > 0
          ? data.latencies.reduce((a, b) => a + b, 0) / data.latencies.length
          : 0;

      // Calcular requisições por minuto (últimas 60 minutos)
      const requestsLastHourCount = data.logs.filter(
        (log) => new Date(log.timestamp) >= oneHourAgo,
      ).length;
      const requestsPerMinute = Math.round(requestsLastHourCount / 60);

      // Calcular total de requisições nas últimas 24 horas
      const requestsLast24hCount = data.logs.filter(
        (log) => new Date(log.timestamp) >= oneDayAgo,
      ).length;

      // Determinar severidade
      const severity = determineSeverity(errorRate, latencyP95);

      return {
        route,
        method,
        latencyP95: Math.round(latencyP95),
        latencyAvg: Math.round(latencyAvg),
        errorRate: Math.round(errorRate * 100) / 100,
        totalRequests,
        requestsPerMinute,
        requestsLast24h: requestsLast24hCount,
        errorCount: data.errorCount,
        severity,
        lastUpdated: data.lastRequest,
      };
    })
    .sort((a, b) => {
      // Ordenar por severidade (crítico primeiro) e depois por latência
      const severityOrder = { critical: 0, warning: 1, healthy: 2 };
      if (severityOrder[a.severity] !== severityOrder[b.severity]) {
        return severityOrder[a.severity] - severityOrder[b.severity];
      }
      return b.latencyP95 - a.latencyP95;
    });

  return metricsArray;
};

/**
 * Determina a severidade de um endpoint baseado em latência e taxa de erro
 */
const determineSeverity = (errorRate: number, latencyP95: number): EndpointSeverity => {
  // 🔴 CRÍTICO: erro > 5% ou latência > 1000ms
  if (errorRate > 5 || latencyP95 > 1000) {
    return "critical";
  }

  // 🟡 ALERTA: erro entre 1-5% ou latência entre 500-1000ms
  if ((errorRate >= 1 && errorRate <= 5) || (latencyP95 >= 500 && latencyP95 <= 1000)) {
    return "warning";
  }

  // 🟢 SAUDÁVEL
  return "healthy";
};

/**
 * Retorna endpoints críticos (com erro alto ou latência alta)
 */
export const getCriticalEndpoints = (
  logs: Log[],
): EndpointMetrics[] => {
  const allMetrics = getEndpointsMetrics(logs);
  return allMetrics.filter((metric) => metric.severity === "critical");
};

/**
 * Retorna endpoints mais lentos
 */
export const getSlowestEndpoints = (
  logs: Log[],
  limit: number = 5,
): EndpointMetrics[] => {
  const allMetrics = getEndpointsMetrics(logs);
  return allMetrics
    .sort((a, b) => b.latencyP95 - a.latencyP95)
    .slice(0, limit);
};

/**
 * Retorna endpoints com maior taxa de erro
 */
export const getErrorProneEndpoints = (
  logs: Log[],
  limit: number = 5,
): EndpointMetrics[] => {
  const allMetrics = getEndpointsMetrics(logs);
  return allMetrics
    .filter((m) => m.errorCount > 0)
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, limit);
};

/**
 * Retorna endpoints com maior volume (requisições por minuto)
 */
export const getMostTrafficEndpoints = (
  logs: Log[],
  limit: number = 5,
): EndpointMetrics[] => {
  const allMetrics = getEndpointsMetrics(logs);
  return allMetrics
    .sort((a, b) => b.requestsPerMinute - a.requestsPerMinute)
    .slice(0, limit);
};

/**
 * Ordena endpoints por critério especificado
 */
export const sortEndpoints = (
  metrics: EndpointMetrics[],
  sortBy: EndpointSortBy,
): EndpointMetrics[] => {
  const sorted = [...metrics];

  switch (sortBy) {
    case "latency":
      sorted.sort((a, b) => b.latencyP95 - a.latencyP95);
      break;
    case "errorRate":
      sorted.sort((a, b) => b.errorRate - a.errorRate);
      break;
    case "volume":
      sorted.sort((a, b) => b.requestsPerMinute - a.requestsPerMinute);
      break;
    case "severity":
      const severityOrder = { critical: 0, warning: 1, healthy: 2 };
      sorted.sort((a, b) => {
        if (severityOrder[a.severity] !== severityOrder[b.severity]) {
          return severityOrder[a.severity] - severityOrder[b.severity];
        }
        return b.latencyP95 - a.latencyP95;
      });
      break;
  }

  return sorted;
};

/**
 * Retorna análise resumida do APM
 */
/**
 * Tipo para dados de série temporal
 */
export interface TimeSeriesData {
  time: string;
  value: number;
}

/**
 * Retorna histórico de latência P95 para um endpoint específico nas últimas 24h
 */
export const getEndpointLatencyTimeSeries = (
  logs: Log[],
  route: string,
  method: string,
): TimeSeriesData[] => {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Filtrar logs do endpoint específico nas últimas 24h
  const endpointLogs = logs.filter((log) => {
    const logRoute = log.metadata?.route || "unknown";
    const logMethod = log.metadata?.method || "GET";
    return (
      new Date(log.timestamp) >= oneDayAgo &&
      logRoute === route &&
      logMethod === method
    );
  });

  if (endpointLogs.length === 0) return [];

  // Agrupar por minuto
  const timeGroups: { [key: string]: number[] } = {};

  endpointLogs.forEach((log) => {
    const timestamp = new Date(log.timestamp);
    const timeKey = timestamp.toLocaleTimeString("pt-BR", {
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

  // Calcular P95 para cada minuto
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
    .filter((item): item is TimeSeriesData => item !== null)
    .sort((a, b) => {
      try {
        const timeA = new Date(`1970-01-01 ${a.time}`).getTime();
        const timeB = new Date(`1970-01-01 ${b.time}`).getTime();
        return timeA - timeB;
      } catch {
        return 0;
      }
    });

  return history;
};

/**
 * Retorna histórico de taxa de erro para um endpoint específico nas últimas 24h
 */
export const getEndpointErrorTimeSeries = (
  logs: Log[],
  route: string,
  method: string,
): TimeSeriesData[] => {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Filtrar logs do endpoint específico nas últimas 24h
  const endpointLogs = logs.filter((log) => {
    const logRoute = log.metadata?.route || "unknown";
    const logMethod = log.metadata?.method || "GET";
    return (
      new Date(log.timestamp) >= oneDayAgo &&
      logRoute === route &&
      logMethod === method
    );
  });

  if (endpointLogs.length === 0) return [];

  // Agrupar por minuto
  const timeGroups: { [key: string]: { total: number; errors: number } } = {};

  endpointLogs.forEach((log) => {
    const timestamp = new Date(log.timestamp);
    const timeKey = timestamp.toLocaleTimeString("pt-BR", {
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

  // Calcular taxa de erro para cada minuto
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
        const timeA = new Date(`1970-01-01 ${a.time}`).getTime();
        const timeB = new Date(`1970-01-01 ${b.time}`).getTime();
        return timeA - timeB;
      } catch {
        return 0;
      }
    });

  return history;
};

export const getAPMSummary = (logs: Log[]) => {
  const allMetrics = getEndpointsMetrics(logs);
  const criticalCount = allMetrics.filter((m) => m.severity === "critical").length;
  const warningCount = allMetrics.filter((m) => m.severity === "warning").length;
  const healthyCount = allMetrics.filter((m) => m.severity === "healthy").length;

  const avgLatency = Math.round(
    allMetrics.reduce((sum, m) => sum + m.latencyP95, 0) / allMetrics.length || 0,
  );

  const avgErrorRate =
    Math.round((allMetrics.reduce((sum, m) => sum + m.errorRate, 0) / allMetrics.length) * 100) /
    100 || 0;

  const slowest = allMetrics[0];
  const mostErrors = allMetrics
    .filter((m) => m.errorCount > 0)
    .sort((a, b) => b.errorRate - a.errorRate)[0];

  return {
    totalEndpoints: allMetrics.length,
    critical: criticalCount,
    warning: warningCount,
    healthy: healthyCount,
    avgLatency,
    avgErrorRate,
    slowest,
    mostErrors,
  };
};