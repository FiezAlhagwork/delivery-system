import Link from 'next/link';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dashboard, OrderStatus } from '@/lib/api/types';
import { formatWorkDay } from '@/lib/format';

const ORDER: OrderStatus[] = ['NEW', 'CAPTAIN_WITH', 'DELIVERED', 'CANCELLED'];

/** Today's orders by status (the server's work day, from 06:00). Each card opens the filtered list. */
export function TodayCounters({ dashboard }: { dashboard: Dashboard }) {
  const day = dashboard.work_day;
  return (
    <section aria-label={`طلبات يوم العمل ${formatWorkDay(day)}`} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {ORDER.map((status) => (
        <Link
          key={status}
          href={`/orders?status=${status}&from=${day}&to=${day}`}
          className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card transition-colors hover:bg-surface-muted"
        >
          <StatusBadge status={status} className="self-start" />
          <span className="text-3xl font-bold text-foreground tabular-nums">{dashboard.today_counts[status]}</span>
        </Link>
      ))}
    </section>
  );
}
