export interface DashboardTemplateProps {
  projectName: string;
  healthScore: string | number;
  timeFilter: string;
  totalEvents: number;
  errorRate: string;
  p95Latency: string;
  onTimeFilterChange?: (filter: string) => void;
  totalEventsChange?: number;
  errorRateChange?: number;
  latencyChange?: number;
  sessionsChange?: number;
  traffic?: number;
  latencyHistory?: Array<{ time: string; value: number }>;
  errorRateHistory?: Array<{ time: string; value: number }>;
  trafficHistory?: Array<{ time: string; value: number }>;
}

export interface HeaderProps {
  projectName: string;
  healthScore: string | number;
  timeFilter: string;
  onTimeFilterChange?: (filter: string) => void;
}

export interface KPISectionProps {
  totalEvents: number;
  errorRate: string;
  p95Latency: string;
  totalEventsChange: number;
  errorRateChange: number;
  latencyChange: number;
  traffic: number;
}
