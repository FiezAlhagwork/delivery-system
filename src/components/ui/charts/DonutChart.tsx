'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/cn';

export type DonutSlice = { label: string; value: number };

const SERIES = 6;
const numberFormat = new Intl.NumberFormat('en-US');
// Full class names, so Tailwind sees them.
const DOT_CLASSES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6'];

/** Slice `index` uses chart-1..6, repeating. */
const sliceColor = (index: number) => `var(--color-chart-${(index % SERIES) + 1})`;

/** Background class matching slice `index`, for a legend next to the chart. */
export const sliceDotClass = (index: number) => DOT_CLASSES[index % SERIES];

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
