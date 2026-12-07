'use client';

import { LayoutDashboard, Plus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { PageShell } from '@/components/layout/PageShell';
import { useAlertClock } from '@/features/orders/live-alerts';
import { formatWorkDay } from '@/lib/format';
import { CaptainBoard } from '../components/CaptainBoard';
import { QueueCard } from '../components/QueueCard';
import { TodayCounters } from '../components/TodayCounters';
import { useDashboard } from '../hooks';

/** The operations board: today's counters, the waiting queue and the captain board. */
export function DashboardScreen() {
  const dashboard = useDashboard();
  // One live clock for the queue and the captain board.
  const clock = useAlertClock();

  if (dashboard.isPending) {
    return (
      <PageShell>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  if (dashboard.isError) {
    return (
      <PageShell>
        <Card>
          <EmptyState
            icon={<LayoutDashboard />}
            title="تعذّر تحميل اللوحة"
            action={
              <Button variant="outline" onClick={() => void dashboard.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        </Card>
      </PageShell>
    );
  }

  const data = dashboard.data;

  return (
    <PageShell
      description={`يوم العمل ${formatWorkDay(data.work_day)}`}
      actions={
        <Button nativeButton={false} render={<Link href="/orders/new" />}>
          <Plus className="size-4" />
          طلب جديد
        </Button>
      }
    >
      <TodayCounters dashboard={data} />
      <QueueCard queue={data.queue} clock={clock} />
      <CaptainBoard captains={data.captains} clock={clock} />
    </PageShell>
  );
}
