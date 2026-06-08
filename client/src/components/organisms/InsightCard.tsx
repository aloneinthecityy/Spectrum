import type { Insight } from "../../services/insights";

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

  const colors = severityColors[insight.severity];

  return (
    <div
      className={`${colors.bg} border ${colors.border} rounded-2xl p-5 mb-4 backdrop-blur-sm`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="text-3xl shrink-0 pt-1">{insight.icon}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={`${colors.title} font-bold text-sm mb-1`}>
            {insight.title}
          </h4>
          <p className="text-textDim text-sm mb-2">{insight.description}</p>

          {insight.recommendation && (
            <div className={`${colors.text} text-xs italic bg-black/20 rounded px-3 py-2 mt-2`}>
              💡 <strong>Recomendação:</strong> {insight.recommendation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
