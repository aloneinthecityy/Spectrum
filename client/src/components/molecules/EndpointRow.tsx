import React from "react";
import type { EndpointMetrics } from "../../services/apm";
import { AlertCircle, TrendingUp, Zap } from "lucide-react";

interface EndpointRowProps {
  endpoint: EndpointMetrics;
  onClick?: () => void;
}

const severityConfig = {
  critical: {
    bgColor: "#fee2e2",
    borderColor: "#fecaca",
    textColor: "#dc2626",
  },
  warning: {
    bgColor: "#fef3c7",
    borderColor: "#fde68a",
    textColor: "#d97706",
  },
  healthy: {
    bgColor: "#f0fdf4",
    borderColor: "#dcfce7",
    textColor: "#16a34a",
  },
};

export const EndpointRow: React.FC<EndpointRowProps> = ({ endpoint, onClick }) => {
  const config = severityConfig[endpoint.severity];
  const severityEmoji =
    endpoint.severity === "critical" ? "🔴" : endpoint.severity === "warning" ? "🟡" : "🟢";

  return (
    <tr
      onClick={onClick}
      className="border-b border-border hover:bg-bg/50 transition-colors cursor-pointer"
      style={{
        backgroundColor: `${config.bgColor}33`, // 20% opacity
      }}
    >
      {/* Endpoint */}
      <td className="px-6 py-4 text-sm">
        <div className="flex items-center gap-2">
          <code className="font-semibold text-text bg-bg px-2 py-1 rounded">
            {endpoint.method}
          </code>
          <span className="text-text">{endpoint.route}</span>
        </div>
      </td>

      {/* Latência */}
      <td className="px-6 py-4 text-sm">
        <div className="flex items-center gap-2">
          <Zap
            size={16}
            style={{
              color:
                endpoint.latencyP95 > 500
                  ? endpoint.latencyP95 > 1000
                    ? "#dc2626"
                    : "#d97706"
                  : "#10b981",
            }}
          />
          <span
            className="font-semibold"
            style={{
              color:
                endpoint.latencyP95 > 500
                  ? endpoint.latencyP95 > 1000
                    ? "#dc2626"
                    : "#d97706"
                  : "#10b981",
            }}
          >
            {endpoint.latencyP95}ms
          </span>
        </div>
      </td>

      {/* Taxa de Erro */}
      <td className="px-6 py-4 text-sm">
        <div className="flex items-center gap-2">
          <AlertCircle
            size={16}
            style={{
              color:
                endpoint.errorRate > 5 ? "#dc2626" : endpoint.errorRate > 1 ? "#d97706" : "#10b981",
            }}
          />
          <span
            className="font-semibold"
            style={{
              color:
                endpoint.errorRate > 5 ? "#dc2626" : endpoint.errorRate > 1 ? "#d97706" : "#10b981",
            }}
          >
            {endpoint.errorRate.toFixed(2)}%
          </span>
        </div>
      </td>

      {/* Requisições (Últimas 24h) */}
      <td className="px-6 py-4 text-sm">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} style={{ color: "var(--color-primary)" }} />
          <span className="text-text font-semibold">{endpoint.requestsLast24h}</span>
        </div>
      </td>

      {/* Total de Requisições */}
      <td className="px-6 py-4 text-sm text-textDim font-semibold">
        {endpoint.totalRequests}
      </td>

      {/* Status */}
      <td className="px-6 py-4 text-sm">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-semibold"
          style={{
            backgroundColor: config.bgColor,
            color: config.textColor,
            border: `1px solid ${config.borderColor}`,
          }}
        >
          <span>{severityEmoji}</span>
          <span className="capitalize">{endpoint.severity}</span>
        </div>
      </td>
    </tr>
  );
};