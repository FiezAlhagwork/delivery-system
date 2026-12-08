'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/cn';
import { sliceColor } from './colors';

export type DonutSlice = { label: string; value: number };

const numberFormat = new Intl.NumberFormat('en-US');

/** Donut on Recharts (imported only in components/ui/charts). Slice colors are the chart tokens in order. */
export function DonutChart({ data, title, className }: { data: DonutSlice[]; title: string; className?: string }) {
  return (
    <div role="img" aria-label={title} className={cn('h-56 w-full', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius="58%" outerRadius="90%" paddingAngle={1} stroke="none">
            {data.map((slice, index) => (
              <Cell key={slice.label} fill={sliceColor(index)} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => numberFormat.format(Number(value))}
            contentStyle={{
              direction: 'rtl',
              textAlign: 'right',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-pop)',
              fontSize: 12,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
