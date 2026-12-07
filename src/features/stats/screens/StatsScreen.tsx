'use client';

import { ChartColumn } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { DatePicker } from '@/components/ui/DatePicker';
import { Field } from '@/components/ui/Field';
import { useDashboard } from '@/features/dashboard/hooks';
import { toApiError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { formatWorkDay } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { DailyCard, HourlyCard } from '../components/ActivityCharts';
import { AreasShareCard } from '../components/AreasShareCard';
import { KpiGrid } from '../components/KpiGrid';
import { NowCard } from '../components/NowCard';
import { TopCaptainsCard, TopCustomersCard } from '../components/TopLists';
import { useStats } from '../hooks';
import type { StatsParams } from '../keys';
import { shiftWorkDay } from '../period';

/** 30 days is the server default, so it is the preset with no params. */
const PRESETS = [7, 30, 90, 365] as const;
const DEFAULT_DAYS = 30;

export function StatsScreen() {
  const url = useUrlParams();
  // "Today" is the server's current work day, never the PC clock.
  const today = useDashboard().data?.work_day ?? null;

  const params: StatsParams = { from: url.get('from') || null, to: url.get('to') || null };
  const stats = useStats(params);
  const fields = stats.isError ? toApiError(stats.error).fields : {};

  const presetRange = (days: number) =>
    days === DEFAULT_DAYS || !today ? { from: null, to: null } : { from: shiftWorkDay(today, 1 - days), to: today };
  const isActive = (days: number) => {
    const range = presetRange(days);
    return range.from === params.from && range.to === params.to;
  };

  return (
    <PageShell>
      <Card className="flex flex-wrap items-end gap-4 p-4">
        <div role="group" aria-label="فترة جاهزة" className="flex flex-wrap gap-1 rounded-lg bg-surface-muted p-1">
          {PRESETS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={isActive(days)}
              disabled={days !== DEFAULT_DAYS && !today}
              onClick={() => url.set(presetRange(days))}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50',
                isActive(days) ? 'bg-secondary text-secondary-foreground shadow-card' : 'text-muted hover:text-foreground',
              )}
            >
              {days === 365 ? 'سنة' : `${days} يوم`}
            </button>
          ))}
        </div>
        <Field label="من يوم عمل" error={fields.from?.[0]} className="min-w-44">
          <DatePicker value={url.get('from')} onChange={(value) => url.set({ from: value })} />
        </Field>
        <Field label="إلى يوم عمل" error={fields.to?.[0]} className="min-w-44">
          <DatePicker value={url.get('to')} onChange={(value) => url.set({ to: value })} />
        </Field>
      </Card>

      {stats.isPending ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-80" />
        </>
      ) : stats.isError ? (
        <Card>
          <EmptyState
            icon={<ChartColumn />}
            title="تعذّر تحميل الإحصائيات"
            action={
              <Button variant="outline" onClick={() => void stats.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        </Card>
      ) : (
        <div className={cn('flex flex-col gap-4', stats.isPlaceholderData && 'opacity-60')}>
          <p className="text-sm text-muted">
            من <span className="font-semibold text-foreground tabular-nums">{formatWorkDay(stats.data.period.from)}</span>{' '}
            إلى <span className="font-semibold text-foreground tabular-nums">{formatWorkDay(stats.data.period.to)}</span>{' '}
            ({stats.data.period.days} يوم) · مقارنة مع{' '}
            <span className="tabular-nums">
              {formatWorkDay(stats.data.period.previous_from)} – {formatWorkDay(stats.data.period.previous_to)}
            </span>
          </p>
          <KpiGrid orders={stats.data.orders} />
          <DailyCard daily={stats.data.daily} />
          <div className="grid gap-4 lg:grid-cols-2">
            <HourlyCard hourly={stats.data.hourly} />
            <AreasShareCard areas={stats.data.areas} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <TopCustomersCard customers={stats.data.top_customers} />
            <TopCaptainsCard captains={stats.data.captains.top} />
          </div>
          <NowCard captains={stats.data.captains.counts} customers={stats.data.customers} />
        </div>
      )}
    </PageShell>
  );
}
