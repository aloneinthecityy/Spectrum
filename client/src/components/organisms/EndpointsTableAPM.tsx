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
        <p className="text-textDim text-center">Nenhum endpoint encontrado</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-3xl overflow-hidden relative z-10 shadow-xl">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-bg/50">
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Endpoint
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Latência (P95)
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Taxa de Erro
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Requests (últimas 24h)
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Total
            </th>
            <th className="text-left px-6 py-4 text-sm font-semibold text-textDim">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {endpoints.map((endpoint, index) => (
            <EndpointRow
              key={`${endpoint.method}-${endpoint.route}`}
              endpoint={endpoint}
              onClick={() => onEndpointClick?.(endpoint)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};