'use client';

import { useId } from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { formatProbability } from '@/lib/utils';

interface Props {
  data: { timestamp: number; probability: number }[];
  height?: number;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { timestamp: number } }> }) {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="bg-surface-2 border border-border rounded px-2 py-1">
      <span className="number text-xs text-accent">{formatProbability(payload[0].value)}</span>
    </div>
  );
}

export default function ProbabilitySparkline({ data, height = 60 }: Props) {
  const gradientId = useId();

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Tooltip content={<CustomTooltip />} cursor={false} />
        <Area
          type="monotone"
          dataKey="probability"
          stroke="#3B82F6"
          strokeWidth={1.5}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{ r: 3, fill: '#3B82F6', stroke: '#0A0A0F', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
