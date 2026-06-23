import type { DashboardTemplateProps } from '../../interfaces/DashboardTemplateProps';
import {
  Header,
  KPISection,
  MetricLineChart,
} from '../organisms';
import { HealthStatus } from '../molecules';
import { Activity, AlertTriangle, BarChart3 } from 'lucide-react';

export const DashboardTemplate = ({
  projectName,
  healthScore,
  timeFilter,
  totalEvents,
  errorRate,
  p95Latency,
  onTimeFilterChange,
  totalEventsChange,
  errorRateChange,
  latencyChange,
  traffic,
  latencyHistory = [],
  errorRateHistory = [],
  trafficHistory = [],
}: DashboardTemplateProps) => {
  return (
    <div className="min-h-screen p-8 lg:p-12 relative overflow-hidden bg-bg text-text font-inter">

      <div
        className="fixed top-[-10%] right-[-10%] w-150 h-150 bg-primary rounded-full blur-[180px] pointer-events-none opacity-10 z-0"
      ></div>

      <Header projectName={projectName} healthScore={healthScore} timeFilter={timeFilter} onTimeFilterChange={onTimeFilterChange}>
        <HealthStatus score={healthScore} />
      </Header>

      <KPISection
        totalEvents={totalEvents}
        errorRate={errorRate}
        p95Latency={p95Latency}
        totalEventsChange={totalEventsChange || 0}
        errorRateChange={errorRateChange || 0}
        latencyChange={latencyChange || 0}
        traffic={traffic || 0}
      />

      {/* Seletor de Período Temporal acima dos Gráficos */}
      <div className="flex justify-end mb-6 relative z-10">
        <div className="flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-2xl shadow-md">
          <span className="text-xs font-semibold text-textDim uppercase tracking-wider">Período:</span>
          <select
            value={timeFilter}
            onChange={(e) => onTimeFilterChange?.(e.target.value)}
            className="bg-bg text-text text-sm font-semibold border-none focus:outline-none cursor-pointer rounded-lg px-2 py-1"
          >
            <option value="all">Todo o tempo</option>
            <option value="24h">Últimas 24h</option>
            <option value="1h">Última 1h</option>
            <option value="15m">Últimos 15 min</option>
          </select>
        </div>
      </div>

      {/* Grid com 3 gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12 relative z-10">
        {/* Gráfico de Latência */}
        <MetricLineChart
          title="Latência"
          description="Tempo de resposta (P95)"
          data={latencyHistory}
          unit="ms"
          icon={Activity}
          color="var(--color-primary)"
          colorHex="#7259FD"
          yAxisLabel="ms"
        />

        {/* Gráfico de Taxa de Erro */}
        <MetricLineChart
          title="Taxa de Erro"
          description="Percentual de erros"
          data={errorRateHistory}
          unit="%"
          icon={AlertTriangle}
          color="var(--color-error)"
          colorHex="#ff3434"
          yAxisLabel="%"
        />

        {/* Gráfico de Tráfego */}
        <MetricLineChart
          title="Tráfego"
          description="Volume de requisições"
          data={trafficHistory}
          unit="reqs"
          icon={BarChart3}
          color="var(--color-success)"
          colorHex="#10b981"
          yAxisLabel="requests"
        />
      </div>
      
    </div>
  );
};
