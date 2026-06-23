import React from "react";
import type { EndpointMetrics } from "../../services/apm";
import { EndpointRow } from "../molecules/EndpointRow";

interface EndpointsTableAPMProps {
  endpoints: EndpointMetrics[];
  onEndpointClick?: (endpoint: EndpointMetrics) => void;
}

export const EndpointsTableAPM: React.FC<EndpointsTableAPMProps> = ({
  endpoints,
  onEndpointClick,
}) => {
  if (endpoints.length === 0) {
    return (
      <div className="bg-card border border-border rounded-3xl p-12 relative z-10 shadow-xl flex items-center justify-center">
        <p className="text-textDim text-center font-medium">Nenhum endpoint monitorado encontrado</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-3xl overflow-hidden relative z-10 shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-card-apm text-textDim text-xs uppercase tracking-wider font-semibold">
              <th className="py-4 px-6">Endpoint</th>
              <th className="py-4 px-6">Latência (P95)</th>
              <th className="py-4 px-6">Taxa de Erro</th>
              <th className="py-4 px-6">Requests (24h)</th>
              <th className="py-4 px-6">Total Requests</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {endpoints.map((endpoint) => (
              <EndpointRow
                key={`${endpoint.method}-${endpoint.route}`}
                endpoint={endpoint}
                onClick={() => onEndpointClick?.(endpoint)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};