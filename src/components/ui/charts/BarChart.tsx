'use client';

import {
  Bar,
  CartesianGrid,
  Legend,
  BarChart as RBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '@/lib/cn';

/** One bar series: a key in each data row, its Arabic label and a token color name (e.g. "status-delivered"). */
export type BarSeries<K extends string> = { key: K; label: string; color: string };

type Props<K extends string> = {
  data: ({ label: string } & Record<K, number>)[];
  series: BarSeries<K>[];
  /** Stack the series in one bar (e.g. delivered + cancelled + open). */
  stacked?: boolean;
  /** Arabic aria-label for the chart. */
  title: string;
  /** Show every n-th x label (e.g. 3 for "12 ص, 3 ص, 6 ص…"). Default: as many as fit. */
  labelEvery?: number;
  className?: string;
};

const color = (token: string) => `var(--color-${token})`;
const numberFormat = new Intl.NumberFormat('en-US');

/**
 * Bar chart on Recharts. Recharts is imported only inside components/ui/charts, so the library can be
 * swapped here alone. Colors come from the theme tokens, digits are Western.
 */
export function BarChart<K extends string>({
  data,
  series,
  stacked = false,
  title,
  labelEvery,
  className,
}: Props<K>) {
  return (
    <div role="img" aria-label={title} className={cn('h-64 w-full', className)} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <RBarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={color('chart-grid')} />
          <XAxis
            dataKey="label"
            reversed
            tickLine={false}
            axisLine={{ stroke: color('chart-grid') }}
            // Arabic labels ("10 ص") read right to left, like the rest of the page.
            tick={{ fill: color('chart-axis'), fontSize: 11, direction: 'rtl' }}
            interval={labelEvery ? labelEvery - 1 : 'preserveStartEnd'}
            minTickGap={labelEvery ? 0 : 8}
          />
          <YAxis
            orientation="right"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            width={36}
            tick={{ fill: color('chart-axis'), fontSize: 11 }}
            tickFormatter={(v: number) => numberFormat.format(v)}
          />
          <Tooltip
            cursor={{ fill: color('surface-muted') }}
            formatter={(value) => numberFormat.format(Number(value))}
            labelStyle={{ direction: 'rtl', fontWeight: 600 }}
            contentStyle={{
              direction: 'rtl',
              textAlign: 'right',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${color('border')}`,
              boxShadow: 'var(--shadow-pop)',
              fontSize: 12,
            }}
          />
          {series.length > 1 ? (
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ direction: 'rtl', fontSize: 12, color: color('muted') }}
            />
          ) : null}
          {series.map((s, index) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              fill={color(s.color)}
              stackId={stacked ? 'stack' : undefined}
              radius={!stacked || index === series.length - 1 ? [4, 4, 0, 0] : 0}
              maxBarSize={36}
            />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </div>
  );
}
