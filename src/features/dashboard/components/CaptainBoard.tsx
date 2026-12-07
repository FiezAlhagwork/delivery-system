import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { liveCaptainOrder, useAlertClock } from '@/features/orders/live-alerts';
import type { CaptainWithStatus, Dashboard } from '@/lib/api/types';
import { formatMinutes } from '@/lib/format';
import { minutesSince } from '@/lib/server-time';

type Clock = ReturnType<typeof useAlertClock>;

/** Available (queue order), busy / full (with their open orders) and absent captains. */
export function CaptainBoard({ captains }: { captains: Dashboard['captains'] }) {
  const clock = useAlertClock();

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Column title="متاحون" count={captains.available.length} empty="لا يوجد كابتن متاح">
        {captains.available.map((captain) => (
          <CaptainRow key={captain.id} captain={captain}>
            {captain.queue_position !== null ? <Badge tone="dark">الدور {captain.queue_position}</Badge> : null}
            {captain.waiting_since ? (
              <span className="text-xs text-muted tabular-nums">
                ينتظر {formatMinutes(minutesSince(captain.waiting_since, clock.now))}
              </span>
            ) : null}
          </CaptainRow>
        ))}
      </Column>

      <Column title="مشغولون" count={captains.busy.length} empty="لا يوجد كابتن مشغول">
        {captains.busy.map((captain) => (
          <CaptainRow key={captain.id} captain={captain} status>
            <CurrentOrders captain={captain} clock={clock} />
          </CaptainRow>
        ))}
      </Column>

      <Column title="غائبون" count={captains.absent.length} empty="لا يوجد غياب اليوم">
        {captains.absent.map((captain) => (
          <CaptainRow key={captain.id} captain={captain}>
            {captain.absence?.note ? <span className="text-xs text-muted">{captain.absence.note}</span> : null}
          </CaptainRow>
        ))}
      </Column>
    </div>
  );
}

function Column({ title, count, empty, children }: { title: string; count: number; empty: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col">
      <CardHeader title={title} actions={<Badge>{count}</Badge>} />
      {count === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">{children}</ul>
      )}
    </Card>
  );
}

function CaptainRow({
  captain,
  status = false,
  children,
}: {
  captain: CaptainWithStatus;
  /** Show the busy / full badge (the busy column holds both). */
  status?: boolean;
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <Link href={`/captains/${captain.id}`} className="font-semibold text-foreground hover:underline">
          {captain.name}
        </Link>
        {status ? <StatusBadge captain={captain.status} /> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </li>
  );
}

function CurrentOrders({ captain, clock }: { captain: CaptainWithStatus; clock: Clock }) {
  return (
    <ul className="flex w-full flex-col gap-1">
      {captain.current_orders.map((order) => {
        const late = liveCaptainOrder(order, clock.now, clock.limits);
        return (
          <li key={order.id} className="flex items-center justify-between gap-2 text-sm">
            <Link href={`/orders/${order.id}`} className="min-w-0 truncate hover:underline">
              <span className="font-bold tabular-nums">{order.number}</span>
              <span className="text-muted"> · {order.address_text}</span>
            </Link>
            {late.isLate ? (
              <span className="inline-flex shrink-0 items-center gap-1">
                <StatusBadge alert="late" />
                <span className="text-xs font-semibold text-alert-late tabular-nums">{formatMinutes(late.minutes)}</span>
              </span>
            ) : (
              <span className="shrink-0 text-xs text-muted tabular-nums">{formatMinutes(late.minutes)}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
