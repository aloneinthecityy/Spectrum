import type { Insight } from "../../services/insights";
import { CheckCircle2, AlertTriangle, AlertOctagon, Lightbulb } from 'lucide-react';

interface InsightCardProps {
  insight: Insight;
}

export function InsightCard({ insight }: InsightCardProps) {
  const severityColors = {
    success: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      text: "text-emerald-400",
      title: "text-emerald-300",
    },
    warning: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      text: "text-amber-400",
      title: "text-amber-300",
    },
    critical: {
      bg: "bg-red-500/10",
      border: "border-red-500/30",
      text: "text-red-400",
      title: "text-red-300",
    },
  };

  const colors = severityColors[insight.severity] || severityColors.warning;

  return (
    <div
      className={`p-5 rounded-3xl border ${colors.bg} ${colors.border} transition-all duration-300 hover:shadow-lg`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="shrink-0 pt-1">
          {insight.severity === 'success' && <CheckCircle2 className="text-emerald-500" size={24} />}
          {insight.severity === 'warning' && <AlertTriangle className="text-amber-500" size={24} />}
          {insight.severity === 'critical' && <AlertOctagon className="text-red-500" size={24} />}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={`${colors.title} font-bold text-sm mb-1`}>
            {insight.title}
          </h4>
          <p className="text-textDim text-sm mb-2">{insight.description}</p>

          {insight.recommendation && (
            <div className={`${colors.text} text-xs bg-black/20 rounded px-3 py-2 mt-2 flex items-center gap-1.5`}>
              <Lightbulb size={12} className="shrink-0" />
              <span><strong>Recomendação:</strong> {insight.recommendation}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
