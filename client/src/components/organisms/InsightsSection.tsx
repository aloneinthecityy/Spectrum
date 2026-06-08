import React from 'react';
import { InsightCard } from '../molecules/InsightCard';
import { Zap } from 'lucide-react';

interface InsightsSectionProps {
  insights: Array<{ title: string; message: string; type: 'error' | 'success' }>;
}

export const InsightsSection: React.FC<InsightsSectionProps> = ({ insights }) => {
  return (
    <div className="mb-12 relative z-10">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 tracking-tighter">
        <Zap size={24} className="text-primary" />
        Insights da IA Spectrum
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.slice(0, 2).map((insight, index) => (
          <InsightCard key={index} title={insight.title} message={insight.message} type={insight.type === 'error' ? 'error' : 'warning'} />
        ))}
      </div>
    </div>
  );
};
