import type { RUMMetrics } from "./rum";

export interface Insight {
  id: string;
  title: string;
  description: string;
  severity: "success" | "warning" | "critical";
  icon: string;
  recommendation?: string;
}

/**
 * Gera insights automáticos baseado em combinações de métricas
 */
export const generateInsights = (metrics: RUMMetrics | null): Insight[] => {
  const insights: Insight[] = [];

  if (!metrics) {
    return [
      {
        id: "no-data-available",
        title: "📊 Sem Insights Disponíveis",
        description: "A aplicação foi recentemente configurada. Aguarde a coleta de dados para análises.",
        severity: "warning",
        icon: "⏳",
        recommendation: "Execute testes ou aguarde tráfego real para gerar insights automáticos.",
      },
    ];
  }

  // Verificar se há dados suficientes
  if (metrics.totalSessions === 0 || !metrics.avgPageLoadTime) {
    return [
      {
        id: "insufficient-data",
        title: "📊 Sem Insights Disponíveis",
        description: "Nenhum dado coletado ainda. Insights serão gerados assim que houver atividade.",
        severity: "warning",
        icon: "⏳",
        recommendation: "Gere tráfego na aplicação ou execute testes para coletar métricas.",
      },
    ];
  }

  const { avgPageLoadTime, avgTTI, errorRate, healthScore = 0 } = metrics;

  console.log('[Insights] Gerando com métricas:', {
    avgPageLoadTime,
    avgTTI,
    errorRate,
    healthScore,
    deviceBreakdown: metrics.devicesBreakdown
  });

  // Regra 1: Site Otimizado
  if (avgPageLoadTime <= 2000 && avgTTI <= 1500 && errorRate <= 0.5) {
    insights.push({
      id: "optimized-site",
      title: "✨ Site Otimizado",
      description: "Performance excelente em todos os aspectos",
      severity: "success",
      icon: "🚀",
      recommendation: "Mantenha assim! Continue monitorando para manter a qualidade.",
    });
  }

  // Regra 1.5: Performance Boa
  if (avgPageLoadTime <= 1500 && avgTTI <= 2000 && errorRate <= 1) {
    insights.push({
      id: "good-performance",
      title: "👍 Performance Boa",
      description: "Todos os indicadores estão dentro de parâmetros aceitáveis",
      severity: "success",
      icon: "✅",
      recommendation: "A performance está ótima. Mantenha o padrão de otimização.",
    });
  }

  // Regra 2: JavaScript Pesado
  if (avgPageLoadTime <= 2000 && avgTTI > 3000 && errorRate <= 2) {
    insights.push({
      id: "heavy-js",
      title: "⚙️ JavaScript Pesado",
      description:
        "HTML carrega rápido, mas JS pesado bloqueia interatividade",
      severity: "warning",
      icon: "📦",
      recommendation:
        "Considere: code-splitting, lazy-loading, minificação ou defer scripts.",
    });
  }

  // Regra 3: Servidor Lento
  if (avgPageLoadTime > 3500 && avgTTI > 3500 && errorRate <= 2) {
    insights.push({
      id: "slow-server",
      title: "🐌 Servidor Lento",
      description:
        "Problema acontece desde o início. Backend ou rede pode estar lenta.",
      severity: "critical",
      icon: "💾",
      recommendation:
        "Otimize: queries de banco, cache, CDN, ou upgrade de infraestrutura.",
    });
  }

  // Regra 4: Problemas Intermediários - Load OK, TTI problema
  if (avgPageLoadTime <= 2500 && avgTTI > 2000 && avgTTI <= 3000) {
    insights.push({
      id: "intermediate-js",
      title: "⚠️ JavaScript Moderadamente Pesado",
      description: "Carregamento ok, mas JS ainda deixa página um pouco travada",
      severity: "warning",
      icon: "🔧",
      recommendation:
        "Otimize bundles: remova dependências desnecessárias ou use tree-shaking.",
    });
  }

  // Regra 4.5: TTI Alto (muito alto)
  if (avgPageLoadTime <= 2000 && avgTTI > 3500) {
    insights.push({
      id: "very-heavy-js",
      title: "🔴 JavaScript Muito Pesado",
      description: "Página carrega mas fica travada por muito tempo. JS bloqueador detectado",
      severity: "critical",
      icon: "⛔",
      recommendation:
        "Urgente: Remova scripts síncronos, use async/defer, ou considere split dinâmico.",
    });
  }

  // Regra 4.7: TTI Superior a Load
  if (avgTTI > avgPageLoadTime * 2 && avgPageLoadTime < 2000 && avgTTI > 2500) {
    insights.push({
      id: "tti-gap",
      title: "⏱️ Grande Gap entre Load e Interatividade",
      description: `TTI é ${Math.round((avgTTI / avgPageLoadTime) * 10) / 10}x maior que o tempo de carregamento`,
      severity: "warning",
      icon: "🚦",
      recommendation:
        "Priorize o carregamento de JS crítico e defira scripts não-essenciais.",
    });
  }

  // Regra 5: Bugs em Produção
  if (errorRate > 5) {
    insights.push({
      id: "bugs-production",
      title: "🚨 Bugs Detectados",
      description: `Taxa de erro ${errorRate.toFixed(2)}% - Investigação urgente necessária`,
      severity: "critical",
      icon: "💥",
      recommendation:
        "Verifique logs de erro, recentes deploys, e considere rollback se necessário.",
    });
  }

  // Regra 6: Erro Taxa Elevada
  if (errorRate > 2 && errorRate <= 5) {
    insights.push({
      id: "high-error-rate",
      title: "⚠️ Taxa de Erro Elevada",
      description: `${errorRate.toFixed(2)}% das requisições têm erros JS`,
      severity: "warning",
      icon: "🔍",
      recommendation: "Verifique console de errors, e-mails de alertas e rastreador de erros.",
    });
  }

  // Regra 6.5: Erro Taxa Moderada
  if (errorRate > 0.5 && errorRate <= 2) {
    insights.push({
      id: "moderate-error-rate",
      title: "⚠️ Taxa de Erro Moderada",
      description: `${errorRate.toFixed(2)}% - Alguns usuários encontraram erros`,
      severity: "warning",
      icon: "⚠️",
      recommendation: "Acompanhe erros em produção e considere melhorar tratamento de exceções.",
    });
  }

  // Regra 7: Alto Tráfego Mobile com Performance Impactada
  if (metrics.devicesBreakdown && metrics.devicesBreakdown.mobile > 60) {
    if (avgPageLoadTime > 2500 || avgTTI > 2000) {
      insights.push({
        id: "mobile-performance",
        title: "📱 Performance Mobile Prejudicada",
        description: `${metrics.devicesBreakdown.mobile}% do tráfego é mobile, com performance impactada`,
        severity: "warning",
        icon: "⚡",
        recommendation:
          "Otimize para mobile: lazy-load imagens, minimize CSS/JS, use compressão.",
      });
    }
  }

  // Regra 7.5: Tráfego Mobile Alto mas Performance Ok
  if (metrics.devicesBreakdown && metrics.devicesBreakdown.mobile > 50 && metrics.devicesBreakdown.mobile <= 60) {
    if (avgPageLoadTime <= 1500 && avgTTI <= 1500) {
      insights.push({
        id: "mobile-optimized",
        title: "📱 Mobile Otimizado",
        description: `${metrics.devicesBreakdown.mobile}% do tráfego é mobile e performance está excelente`,
        severity: "success",
        icon: "📲",
        recommendation: "Excelente suporte mobile! Continue mantendo esta qualidade.",
      });
    }
  }

  // Regra 7.7: Load Time Alto
  if (avgPageLoadTime > 3000 && avgPageLoadTime <= 4500) {
    insights.push({
      id: "slow-initial-load",
      title: "🐢 Carregamento Lento",
      description: `Tempo de carregamento em ${avgPageLoadTime}ms - Acima do ideal`,
      severity: "warning",
      icon: "⏳",
      recommendation:
        "Otimize: comprima recursos, use CDN, cache, ou otimize queries de banco de dados.",
    });
  }

  // Regra 7.9: Load Time Muito Alto
  if (avgPageLoadTime > 4500) {
    insights.push({
      id: "very-slow-load",
      title: "🚨 Carregamento Muito Lento",
      description: `Tempo de carregamento em ${avgPageLoadTime}ms - Crítico`,
      severity: "critical",
      icon: "🔥",
      recommendation:
        "Investigação urgente: verifique performance do servidor, network, e tamanho dos assets.",
    });
  }

  // Regra 8: Saúde Geral Degradada
  if (healthScore > 0 && healthScore < 50) {
    insights.push({
      id: "health-degraded",
      title: "📉 Saúde Geral Baixa",
      description: `Health score em ${Math.round(healthScore)}% - Múltiplos problemas detectados`,
      severity: "critical",
      icon: "❌",
      recommendation: "Priorize as recomendações acima. Comece pelo que tiver maior impacto.",
    });
  }

  // Regra 8.5: Saúde Excelente
  if (healthScore >= 80 && healthScore <= 100) {
    insights.push({
      id: "health-excellent",
      title: "🎯 Saúde Excelente",
      description: `Health score em ${Math.round(healthScore)}% - Sistema em ótima condição`,
      severity: "success",
      icon: "⭐",
      recommendation: "Sistema em excelente estado! Mantenha o padrão de qualidade.",
    });
  }

  // Regra 9: Saúde Moderada
  if (healthScore > 50 && healthScore < 80) {
    insights.push({
      id: "health-moderate",
      title: "⚙️ Saúde Moderada",
      description: `Health score em ${Math.round(healthScore)}% - Há espaço para melhorias`,
      severity: "warning",
      icon: "📊",
      recommendation: "Continue monitorando. Implemente otimizações gradualmente.",
    });
  }

  // Regra 10: Tudo Normal
  if (insights.length === 0) {
    insights.push({
      id: "all-normal",
      title: "✅ Tudo Normal",
      description: "Nenhum problema identificado nas métricas",
      severity: "success",
      icon: "👍",
      recommendation: "Continue monitorando regularmente.",
    });
  }

  console.log('[Insights] Insights gerados:', insights.map(i => i.id));

  return insights;
};
