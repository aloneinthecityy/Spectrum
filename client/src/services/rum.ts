import type { Log } from "../interfaces/DashboardMetrics";

/**
 * Métricas RUM (Real User Monitoring)
 */
export interface RUMMetrics {
  avgPageLoadTime: number; // ms
  avgTTI: number; // ms
  errorRate: number; // %
  jsErrorCount: number;
  totalSessions: number;
  devicesBreakdown: {
    desktop: number;
    mobile: number;
  };
  healthScore?: number; // 0-100
}

/**
 * Dados de página para análise
 */
export interface PageMetrics {
  url: string;
  avgLoadTime: number;
  errorCount: number;
  errorRate: number;
  accesses: number;
}

/**
 * Serie temporal para gráficos
 */
export interface TimeSeriesData {
  time: string;
  value: number;
}

/**
 * Calcula métricas RUM gerais
 */
export const getRUMMetrics = (logs: Log[]): RUMMetrics => {
  if (logs.length === 0) {
    return {
      avgPageLoadTime: 0,
      avgTTI: 0,
      errorRate: 0,
      jsErrorCount: 0,
      totalSessions: 0,
      devicesBreakdown: { desktop: 0, mobile: 0 },
    };
  }

  console.log('[RUM] Total logs recebidos:', logs.length);
  console.log('[RUM] Tipos de logs:', logs.map(l => l.metadata?.type || 'unknown').slice(0, 10));

  // Logs de page-load para calcular tempo de carregamento e TTI
  const pageLoadLogs = logs.filter((log) => log.metadata?.type === "page-load");
  console.log('[RUM] Page load logs encontrados:', pageLoadLogs.length);

  // Logs de erro JS
  const jsErrorLogs = logs.filter((log) => log.metadata?.type === "js-error");
  console.log('[RUM] JS Error logs encontrados:', jsErrorLogs.length);

  // Calcular tempo médio de carregamento
  const avgPageLoadTime =
    pageLoadLogs.length > 0
      ? Math.round(
          pageLoadLogs.reduce((sum, log) => sum + (log.metadata?.pageLoadTime || 0), 0) /
            pageLoadLogs.length,
        )
      : 0;

  // Calcular TTI médio
  const avgTTI =
    pageLoadLogs.length > 0
      ? Math.round(
          pageLoadLogs.reduce((sum, log) => sum + (log.metadata?.tti || 0), 0) / pageLoadLogs.length,
        )
      : 0;

  // Calcular taxa de erro JS
  const errorRate = logs.length > 0 ? (jsErrorLogs.length / logs.length) * 100 : 0;

  // Breakdown de dispositivos
  const desktopCount = pageLoadLogs.filter((log) => log.metadata?.deviceType === "desktop").length;
  const mobileCount = pageLoadLogs.filter((log) => log.metadata?.deviceType === "mobile").length;

  // Calcular Health Score
  const healthScore = Math.max(
    0,
    Math.round(
      100 -
        (avgPageLoadTime / 50 + avgTTI / 40 + errorRate * 10) / 3
    )
  );

  return {
    avgPageLoadTime,
    avgTTI,
    errorRate: Math.round(errorRate * 100) / 100,
    jsErrorCount: jsErrorLogs.length,
    totalSessions: pageLoadLogs.length,
    devicesBreakdown: {
      desktop: desktopCount,
      mobile: mobileCount,
    },
    healthScore,
  };
};

/**
 * Retorna histórico de tempo de carregamento nas últimas 24h
 */
export const getPageLoadTimeHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): TimeSeriesData[] => {
  // Filtrar apenas page-load logs
  const pageLoadLogs = logs.filter(
    (log) => log.metadata?.type === "page-load"
  );

  console.log('[getPageLoadTimeHistory] Total page-load logs:', pageLoadLogs.length);
  
  if (pageLoadLogs.length === 0) {
    console.log('[getPageLoadTimeHistory] Nenhum log encontrado');
    return [];
  }

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: number[] } = {};

  pageLoadLogs.forEach((log) => {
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

    const loadTime = log.metadata?.pageLoadTime || 0;
    if (loadTime > 0) {
      timeGroups[timeKey].push(loadTime);
    }
  });

  // Calcular média para cada minuto
  const history = Object.entries(timeGroups)
    .map(([time, loadTimes]) => {
      const avgLoadTime = loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length;
      return {
        time,
        value: Math.round(avgLoadTime),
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
 * Retorna histórico de TTI nas últimas 24h
 */
export const getTTIHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): TimeSeriesData[] => {
  // Filtrar apenas page-load logs
  const pageLoadLogs = logs.filter(
    (log) => log.metadata?.type === "page-load"
  );

  console.log('[getTTIHistory] Total page-load logs:', pageLoadLogs.length);

  if (pageLoadLogs.length === 0) {
    console.log('[getTTIHistory] Nenhum log encontrado');
    return [];
  }

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: number[] } = {};

  pageLoadLogs.forEach((log) => {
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

    const tti = log.metadata?.tti || 0;
    if (tti > 0) {
      timeGroups[timeKey].push(tti);
    }
  });

  // Calcular média para cada minuto
  const history = Object.entries(timeGroups)
    .map(([time, ttis]) => {
      const avgTTI = ttis.reduce((a, b) => a + b, 0) / ttis.length;
      return {
        time,
        value: Math.round(avgTTI),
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
 * Retorna histórico de taxa de erro JS nas últimas 24h
 */
export const getJSErrorRateHistory = (
  logs: Log[],
  timeFilter: string = "24h"
): TimeSeriesData[] => {
  const recentLogs = logs;

  console.log('[getJSErrorRateHistory] Total logs:', recentLogs.length);

  if (recentLogs.length === 0) return [];

  const showDate = timeFilter === "all" || timeFilter === "24h";
  const timeGroups: { [key: string]: { total: number; errors: number } } = {};

  recentLogs.forEach((log) => {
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

    if (log.metadata?.type === "js-error") {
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
 * Retorna páginas mais lentas
 */
export const getSlowestPages = (logs: Log[], limit: number = 10): PageMetrics[] => {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Filtrar apenas logs das últimas 24h
  const recentLogs = logs.filter((log) => new Date(log.timestamp) >= oneDayAgo);

  // Agrupar por URL
  const pageGroups: {
    [key: string]: {
      loadTimes: number[];
      errorCount: number;
      totalCount: number;
    };
  } = {};

  recentLogs.forEach((log) => {
    const url = log.metadata?.url || "unknown";

    if (!pageGroups[url]) {
      pageGroups[url] = {
        loadTimes: [],
        errorCount: 0,
        totalCount: 0,
      };
    }

    pageGroups[url].totalCount++;

    // Se for página carregada, pega o tempo
    if (log.metadata?.type === "page-load" && log.metadata?.pageLoadTime) {
      pageGroups[url].loadTimes.push(log.metadata.pageLoadTime);
    }

    // Se for erro JS, conta
    if (log.metadata?.type === "js-error") {
      pageGroups[url].errorCount++;
    }
  });

  // Converter para array e calcular métricas
  const pages: PageMetrics[] = Object.entries(pageGroups)
    .map(([url, data]) => {
      const avgLoadTime =
        data.loadTimes.length > 0
          ? Math.round(data.loadTimes.reduce((a, b) => a + b, 0) / data.loadTimes.length)
          : 0;

      const errorRate =
        data.totalCount > 0 ? Math.round((data.errorCount / data.totalCount) * 100 * 100) / 100 : 0;

      return {
        url,
        avgLoadTime,
        errorCount: data.errorCount,
        errorRate,
        accesses: data.totalCount,
      };
    })
    .sort((a, b) => b.avgLoadTime - a.avgLoadTime)
    .slice(0, limit);

  return pages;
};

/**
 * Retorna breakdown de dispositivos para gráfico pizza
 */
export const getDeviceBreakdown = (logs: Log[]) => {
  // Filtrar logs de page-load que têm deviceType
  const pageLoadLogs = logs.filter((log) => log.metadata?.type === "page-load");

  const desktopCount = pageLoadLogs.filter((log) => log.metadata?.deviceType === "desktop").length;
  const mobileCount = pageLoadLogs.filter((log) => log.metadata?.deviceType === "mobile").length;

  const total = desktopCount + mobileCount;

  return {
    data: [
      {
        name: "Desktop",
        value: total > 0 ? Math.round((desktopCount / total) * 100) : 0,
        color: "#7259FD",
      },
      {
        name: "Mobile",
        value: total > 0 ? Math.round((mobileCount / total) * 100) : 0,
        color: "#10b981",
      },
    ],
    total: desktopCount + mobileCount,
  };
};
