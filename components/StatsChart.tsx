
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { TraitWeights } from '../types';

interface StatsChartProps {
  scores: TraitWeights;
}

export const StatsChart: React.FC<StatsChartProps> = ({ scores }) => {
  const data = [
    { subject: 'Vibrancy', A: (scores.vibrancy + 1) * 50 },
    { subject: 'Complexity', A: (scores.complexity + 1) * 50 },
    { subject: 'Organic', A: (scores.organic + 1) * 50 },
    { subject: 'Energy', A: (scores.energy + 1) * 50 },
    { subject: 'Mood', A: (scores.mood + 1) * 50 },
  ];

  return (
    <div className="w-full h-[300px] md:h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#1e293b" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, letterSpacing: '0.1em' }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Aesthetic Profile"
            dataKey="A"
            stroke="#10b981"
            fill="#06b6d4"
            fillOpacity={0.2}
            strokeWidth={1}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
