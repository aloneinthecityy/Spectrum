import React from "react";
import type { EndpointMetrics } from "../../services/apm";
import { AlertCircle, TrendingUp, Zap, ChevronRight } from "lucide-react";

interface EndpointRowProps {
  endpoint: EndpointMetrics;
  onClick?: () => void;
}

const severityConfig = {
  critical: {
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    text: "text-red-500",
    dot: "bg-red-500",
    label: "CRITICAL",
  },
  warning: {
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    text: "text-amber-500",
    dot: "bg-amber-500",
    label: "WARNING",
  },
  healthy: {
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    text: "text-emerald-500",
    dot: "bg-emerald-500",
    label: "HEALTHY",
  },
};

export const EndpointRow: React.FC<EndpointRowProps> = ({ endpoint, onClick }) => {
  const config = severityConfig[endpoint.severity];

  const getLatencyColor = (latency: number) => {
    if (latency > 1000) return "text-red-500";
    if (latency > 500) return "text-amber-500";
    return "text-emerald-500";
  };

  const getErrorRateColor = (rate: number) => {
    if (rate > 5) return "text-red-500";
    if (rate > 1) return "text-amber-500";
    return "text-emerald-500";
  };

  return (
    <tr
      onClick={onClick}
      className="border-b border-border/60 hover:bg-bg/40 transition-colors cursor-pointer group"
    >
      {/* Endpoint */}
      <td className="px-6 py-4 text-sm font-mono">
        <div className="flex items-center gap-2">
          {endpoint.method && (
            <span className="font-bold text-primary mr-1.5 bg-primary/10 px-2 py-0.5 rounded border border-primary/20 text-xs">
              {endpoint.method}
            </span>
          )}
          <span className="text-text font-mono">{endpoint.route}</span>
        </div>
      </td>

      {/* Latência */}
      <td className="px-6 py-4 text-sm font-mono">
        <div className="flex items-center gap-2">
          <Zap size={15} className={getLatencyColor(endpoint.latencyP95)} />
          <span className={`font-semibold ${getLatencyColor(endpoint.latencyP95)}`}>
            {endpoint.latencyP95}ms
          </span>
        </div>
      </td>

      {/* Taxa de Erro */}
      <td className="px-6 py-4 text-sm font-mono">
        <div className="flex items-center gap-2">
          <AlertCircle size={15} className={getErrorRateColor(endpoint.errorRate)} />
          <span className={`font-semibold ${getErrorRateColor(endpoint.errorRate)}`}>
            {endpoint.errorRate.toFixed(2)}%
          </span>
        </div>
      </td>

      {/* Requisições (Últimas 24h) */}
      <td className="px-6 py-4 text-sm font-mono">
        <div className="flex items-center gap-2">
          <TrendingUp size={15} className="text-primary" />
          <span className="text-text font-semibold">{endpoint.requestsLast24h}</span>
        </div>
      </td>

      {/* Total de Requisições */}
      <td className="px-6 py-4 text-sm font-mono text-textDim font-semibold">
        {endpoint.totalRequests}
      </td>

      {/* Status */}
      <td className="px-6 py-4 text-sm">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${config.bg} ${config.text} ${config.border}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          {config.label}
        </span>
      </td>

      {/* Action Chevron */}
      <td className="px-6 py-4 text-right w-16">
        <ChevronRight size={16} className="text-textDim opacity-0 group-hover:opacity-100 transition-opacity" />
      </td>
    </tr>
  );
};