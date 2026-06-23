import { Activity, AlertTriangle, Zap, BarChart3 } from "lucide-react";
import type { KPISectionProps } from "../../interfaces/DashboardTemplateProps";
import { KPICard } from "../molecules/KPICard";

export const KPISection = ({
  totalEvents,
  errorRate,
  p95Latency,
  totalEventsChange,
  errorRateChange,
  latencyChange,
  traffic,
}: KPISectionProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 relative z-10">
      <KPICard
        title="Eventos Totais"
        value={
          totalEvents >= 1000000
            ? `${(totalEvents / 1000000).toFixed(2)}M`
            : totalEvents >= 1000
            ? `${(totalEvents / 1000).toFixed(2)}K`
            : totalEvents.toString()
        }
        change={{
          value: totalEventsChange,
          isPositive: totalEventsChange > 0, // Mais eventos = bom
        }}
        icon={Activity}
        explanation="Total de TODOS OS LOGS coletados nesse projeto e processados pelo Spectrum. Serve como métrica básica de volume."
      />
      <KPICard
        title="Taxa de Erro"
        value={errorRate}
        change={{
          value: errorRateChange,
          isPositive: errorRateChange < 0, // Menos erro = bom
        }}
        icon={AlertTriangle}
        explanation="Proporção de requisições que retornaram com severidade ERROR sobre o total no período. Mede a estabilidade geral."
      />
      <KPICard
        title="Latência (P95)"
        value={p95Latency}
        change={{
          value: latencyChange,
          isPositive: latencyChange < 0, // Menos latência = bom
        }}
        icon={Zap}
        explanation="Tempo máximo de resposta de 95% das requisições. O percentil 95 (P95) é a métrica padrão da indústria de observabilidade."
      />
      <KPICard
        title="Tráfego (requests no último minuto)"
        value={traffic}
        change={{
          value: traffic, // Variação de tráfego pode ser interpretada de várias formas, aqui só mostramos o valor atual
          isPositive: traffic > 0, // Mais tráfego geralmente é bom, mas depende do contexto
        }}
        icon={BarChart3}
        explanation="Mede a taxa de transferência instantânea, contando o volume total de acessos recebidos no último minuto de atividade."
       />
    </div>
  );
};
